-- ============================================================================
-- CjenikSync — 0001 schema
--
-- Conventions
--  * Every business table carries org_id. It is the single tenancy axis and the
--    only thing RLS keys on (see 0002_rls.sql).
--  * Money: NUMERIC, never float. Unit costs keep 6 decimals (a price per metre
--    of a 4 m pipe needs them); totals keep 2.
--  * Percentages: NUMERIC(7,4) so 17, 12.5 and 0.0001 all fit exactly.
--  * updated_at is maintained by a trigger, never by the client.
-- ============================================================================

create extension if not exists "pgcrypto";      -- gen_random_uuid()
create extension if not exists "pg_trgm";       -- trigram index for name search

-- ---------------------------------------------------------------------------
-- shared helpers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- enums
-- ---------------------------------------------------------------------------
create type public.member_role as enum ('owner', 'member');
create type public.plan_id as enum ('free', 'starter', 'business');
create type public.import_status as enum (
  'uploaded',     -- file parsed, awaiting column mapping
  'mapping',      -- user is mapping columns
  'processing',   -- rows being validated + matched
  'completed',
  'partially_failed',
  'failed',
  'cancelled'
);
create type public.match_status as enum (
  'auto_matched',
  'needs_review',
  'unmatched',
  'confirmed',
  'rejected'
);
create type public.match_method as enum (
  'ean',
  'mpn',
  'saved_rule_sku',
  'saved_rule_name',
  'internal_sku',
  'exact_normalized_name',
  'fuzzy',
  'ai_assisted',
  'manual',
  'none'
);
create type public.po_status as enum ('draft', 'sent', 'confirmed', 'cancelled');

-- ---------------------------------------------------------------------------
-- profiles — 1:1 mirror of auth.users, so we can join a display name
-- ---------------------------------------------------------------------------
create table public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  email        text not null,
  full_name    text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Auto-create a profile row whenever Supabase Auth creates a user.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- organizations
-- ---------------------------------------------------------------------------
create table public.organizations (
  id                      uuid primary key default gen_random_uuid(),
  name                    text not null check (length(trim(name)) between 2 and 120),
  -- ISO 4217 code the whole organisation compares in.
  base_currency           text not null default 'BAM' check (base_currency ~ '^[A-Z]{3}$'),
  default_vat_rate        numeric(7,4) not null default 17 check (default_vat_rate between 0 and 100),
  -- Alert thresholds (see src/lib/alerts.ts).
  cost_increase_pct       numeric(7,4) not null default 5 check (cost_increase_pct >= 0),
  cost_decrease_pct       numeric(7,4) not null default 5 check (cost_decrease_pct >= 0),
  unusual_change_pct      numeric(7,4) not null default 40 check (unusual_change_pct >= 0),
  stale_price_list_days   integer not null default 45 check (stale_price_list_days between 1 and 3650),
  default_target_margin   numeric(7,4) not null default 20 check (default_target_margin >= 0 and default_target_margin < 100),
  -- Matching thresholds; kept per-org so a cautious user can raise them.
  auto_accept_threshold   numeric(5,4) not null default 0.92 check (auto_accept_threshold between 0.5 and 1),
  review_threshold        numeric(5,4) not null default 0.55 check (review_threshold between 0 and 1),
  -- AI is opt-in per organisation and can be switched off entirely.
  ai_matching_enabled     boolean not null default false,
  plan                    public.plan_id not null default 'free',
  -- Set manually in the MVP; see docs/BILLING.md.
  plan_valid_until        date,
  created_by              uuid not null references auth.users(id) on delete restrict,
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now(),
  constraint review_below_auto check (review_threshold < auto_accept_threshold)
);

create trigger organizations_set_updated_at
  before update on public.organizations
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- memberships
-- ---------------------------------------------------------------------------
create table public.memberships (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references public.organizations(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  role        public.member_role not null default 'member',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (org_id, user_id)
);

create index memberships_user_idx on public.memberships (user_id);
create index memberships_org_idx on public.memberships (org_id);

create trigger memberships_set_updated_at
  before update on public.memberships
  for each row execute function public.set_updated_at();

-- An organisation must never be left without an owner.
create or replace function public.prevent_last_owner_removal()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  remaining integer;
begin
  if (tg_op = 'DELETE' and old.role = 'owner')
     or (tg_op = 'UPDATE' and old.role = 'owner' and new.role <> 'owner') then
    select count(*) into remaining
    from public.memberships
    where org_id = old.org_id and role = 'owner' and id <> old.id;

    if remaining = 0 then
      raise exception 'Organizacija mora imati barem jednog vlasnika.'
        using errcode = 'check_violation';
    end if;
  end if;
  return case tg_op when 'DELETE' then old else new end;
end;
$$;

create trigger memberships_keep_an_owner
  before update or delete on public.memberships
  for each row execute function public.prevent_last_owner_removal();

-- ---------------------------------------------------------------------------
-- suppliers
-- ---------------------------------------------------------------------------
create table public.suppliers (
  id                    uuid primary key default gen_random_uuid(),
  org_id                uuid not null references public.organizations(id) on delete cascade,
  name                  text not null check (length(trim(name)) between 1 and 160),
  contact_email         text check (contact_email is null or contact_email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  contact_phone         text,
  notes                 text,
  -- Defaults applied to every imported row that does not state its own value.
  default_currency      text not null default 'BAM' check (default_currency ~ '^[A-Z]{3}$'),
  default_unit          text not null default 'kom',
  default_vat_rate      numeric(7,4) not null default 17 check (default_vat_rate between 0 and 100),
  prices_include_vat    boolean not null default false,
  default_discount_pct  numeric(7,4) not null default 0 check (default_discount_pct >= 0 and default_discount_pct < 100),
  additional_cost_pct   numeric(7,4) not null default 0 check (additional_cost_pct >= 0),
  additional_cost_abs   numeric(18,6) not null default 0 check (additional_cost_abs >= 0),
  -- Noise prefixes stripped from product names for this supplier.
  strip_prefixes        text[] not null default '{}',
  is_active             boolean not null default true,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),
  unique (org_id, name)
);

create index suppliers_org_idx on public.suppliers (org_id) where is_active;

create trigger suppliers_set_updated_at
  before update on public.suppliers
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- master products — the organisation's canonical catalogue
-- ---------------------------------------------------------------------------
create table public.master_products (
  id                    uuid primary key default gen_random_uuid(),
  org_id                uuid not null references public.organizations(id) on delete cascade,
  internal_sku          text,
  name                  text not null check (length(trim(name)) between 1 and 300),
  normalized_name       text not null default '',
  brand                 text,
  mpn                   text,
  ean                   text check (ean is null or ean ~ '^[0-9]{8,14}$'),
  category              text,
  base_unit             text not null default 'kom',
  pack_qty              numeric(18,6) not null default 1 check (pack_qty > 0),
  current_sale_price    numeric(18,6) check (current_sale_price is null or current_sale_price >= 0),
  sale_price_includes_vat boolean not null default true,
  vat_rate              numeric(7,4) not null default 17 check (vat_rate between 0 and 100),
  min_margin_pct        numeric(7,4) not null default 20 check (min_margin_pct >= 0 and min_margin_pct < 100),
  is_active             boolean not null default true,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

-- Internal SKU is unique per organisation when present.
create unique index master_products_org_sku_key
  on public.master_products (org_id, upper(internal_sku))
  where internal_sku is not null;

-- The same EAN must not appear twice in one catalogue — it would make Layer 1
-- matching ambiguous.
create unique index master_products_org_ean_key
  on public.master_products (org_id, ean)
  where ean is not null;

create index master_products_org_idx on public.master_products (org_id) where is_active;
create index master_products_normalized_name_idx
  on public.master_products using gin (normalized_name gin_trgm_ops);
create index master_products_category_idx on public.master_products (org_id, category);

create trigger master_products_set_updated_at
  before update on public.master_products
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- imports
-- ---------------------------------------------------------------------------
create table public.imports (
  id                  uuid primary key default gen_random_uuid(),
  org_id              uuid not null references public.organizations(id) on delete cascade,
  supplier_id         uuid not null references public.suppliers(id) on delete cascade,
  uploaded_by         uuid references auth.users(id) on delete set null,
  original_filename   text not null,
  file_format         text not null check (file_format in ('csv', 'xlsx')),
  file_size_bytes     integer not null check (file_size_bytes >= 0),
  -- SHA-256 of the uploaded bytes; used to warn about re-uploading an identical file.
  file_hash           text,
  sheet_name          text,
  delimiter           text,
  encoding            text,
  status              public.import_status not null default 'uploaded',
  -- Header row exactly as read from the file.
  source_headers      jsonb not null default '[]'::jsonb,
  -- First N rows, kept only until the import completes (see cleanup in 0003).
  preview_rows        jsonb not null default '[]'::jsonb,
  -- { "net_price": 4, "name": 1, ... }
  column_mapping      jsonb not null default '{}'::jsonb,
  total_rows          integer not null default 0,
  imported_rows       integer not null default 0,
  rejected_rows       integer not null default 0,
  duplicate_rows      integer not null default 0,
  auto_matched_rows   integer not null default 0,
  review_rows         integer not null default 0,
  unmatched_rows      integer not null default 0,
  truncated           boolean not null default false,
  valid_from          date,
  error_message       text,
  created_at          timestamptz not null default now(),
  completed_at        timestamptz,
  updated_at          timestamptz not null default now()
);

create index imports_org_created_idx on public.imports (org_id, created_at desc);
create index imports_supplier_idx on public.imports (supplier_id, created_at desc);
create index imports_status_idx on public.imports (org_id, status);

create trigger imports_set_updated_at
  before update on public.imports
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- import_rows — rejected/duplicate rows kept so the user can download and fix
-- ---------------------------------------------------------------------------
create table public.import_rows (
  id            uuid primary key default gen_random_uuid(),
  org_id        uuid not null references public.organizations(id) on delete cascade,
  import_id     uuid not null references public.imports(id) on delete cascade,
  row_number    integer not null,
  outcome       text not null check (outcome in ('imported', 'rejected', 'duplicate')),
  raw_values    jsonb not null default '[]'::jsonb,
  issues        jsonb not null default '[]'::jsonb,
  created_at    timestamptz not null default now()
);

create index import_rows_import_idx on public.import_rows (import_id, outcome);

-- ---------------------------------------------------------------------------
-- column_mappings — one reusable template per supplier
-- ---------------------------------------------------------------------------
create table public.column_mappings (
  id            uuid primary key default gen_random_uuid(),
  org_id        uuid not null references public.organizations(id) on delete cascade,
  supplier_id   uuid not null references public.suppliers(id) on delete cascade,
  -- Header row this template was built from, so we can warn when it changes.
  source_headers jsonb not null default '[]'::jsonb,
  mapping       jsonb not null default '{}'::jsonb,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (supplier_id)
);

create trigger column_mappings_set_updated_at
  before update on public.column_mappings
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- supplier_products — a supplier's catalogue entry, stable across imports
-- ---------------------------------------------------------------------------
create table public.supplier_products (
  id                  uuid primary key default gen_random_uuid(),
  org_id              uuid not null references public.organizations(id) on delete cascade,
  supplier_id         uuid not null references public.suppliers(id) on delete cascade,
  supplier_sku        text,
  supplier_sku_norm   text,
  original_name       text not null,
  normalized_name     text not null default '',
  brand               text,
  mpn                 text,
  mpn_norm            text,
  ean                 text,
  category            text,
  source_unit         text not null default 'kom',
  pack_qty            numeric(18,6) not null default 1 check (pack_qty > 0),
  -- matching state
  master_product_id   uuid references public.master_products(id) on delete set null,
  match_status        public.match_status not null default 'unmatched',
  match_method        public.match_method not null default 'none',
  match_confidence    numeric(5,4) check (match_confidence is null or match_confidence between 0 and 1),
  -- [{ code, label, detail }]
  match_reasons       jsonb not null default '[]'::jsonb,
  match_conflicts     jsonb not null default '[]'::jsonb,
  -- Alternative candidates offered in the review queue.
  match_alternatives  jsonb not null default '[]'::jsonb,
  reviewed_by         uuid references auth.users(id) on delete set null,
  reviewed_at         timestamptz,
  first_seen_import   uuid references public.imports(id) on delete set null,
  last_seen_import    uuid references public.imports(id) on delete set null,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- Identity within a supplier: the SKU when present, otherwise the normalized name.
create unique index supplier_products_sku_key
  on public.supplier_products (supplier_id, supplier_sku_norm)
  where supplier_sku_norm is not null;
create unique index supplier_products_name_key
  on public.supplier_products (supplier_id, normalized_name)
  where supplier_sku_norm is null;

create index supplier_products_org_idx on public.supplier_products (org_id);
create index supplier_products_master_idx on public.supplier_products (master_product_id);
create index supplier_products_review_idx
  on public.supplier_products (org_id, match_status)
  where match_status in ('needs_review', 'unmatched');
create index supplier_products_name_trgm_idx
  on public.supplier_products using gin (normalized_name gin_trgm_ops);

create trigger supplier_products_set_updated_at
  before update on public.supplier_products
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- supplier_offers — one priced snapshot per supplier_product per import
-- ---------------------------------------------------------------------------
create table public.supplier_offers (
  id                        uuid primary key default gen_random_uuid(),
  org_id                    uuid not null references public.organizations(id) on delete cascade,
  supplier_id               uuid not null references public.suppliers(id) on delete cascade,
  supplier_product_id       uuid not null references public.supplier_products(id) on delete cascade,
  master_product_id         uuid references public.master_products(id) on delete set null,
  import_id                 uuid not null references public.imports(id) on delete cascade,

  source_unit               text not null,
  base_unit                 text not null,
  pack_qty                  numeric(18,6) not null check (pack_qty > 0),

  net_unit_price            numeric(18,6) not null check (net_unit_price >= 0),
  gross_unit_price          numeric(18,6) not null check (gross_unit_price >= 0),
  vat_rate                  numeric(7,4) not null check (vat_rate between 0 and 100),
  discount_pct              numeric(7,4) not null default 0 check (discount_pct >= 0 and discount_pct < 100),
  additional_cost_pct       numeric(7,4) not null default 0 check (additional_cost_pct >= 0),
  additional_cost_abs       numeric(18,6) not null default 0 check (additional_cost_abs >= 0),
  currency                  text not null check (currency ~ '^[A-Z]{3}$'),
  exchange_rate             numeric(18,8) not null check (exchange_rate > 0),

  -- The comparable number. Always net, always in the org base currency,
  -- always per one base_unit. Computed in TypeScript (src/lib/cost.ts).
  effective_unit_cost       numeric(18,6) not null check (effective_unit_cost >= 0),
  effective_gross_unit_cost numeric(18,6) not null check (effective_gross_unit_cost >= 0),
  -- The audit trail of how effective_unit_cost was derived.
  cost_breakdown            jsonb not null default '[]'::jsonb,

  stock_qty                 numeric(18,6),
  valid_from                date,
  imported_at               timestamptz not null default now(),
  -- Exactly one current offer per supplier_product.
  is_current                boolean not null default true,
  created_at                timestamptz not null default now()
);

create unique index supplier_offers_current_key
  on public.supplier_offers (supplier_product_id)
  where is_current;
create index supplier_offers_master_current_idx
  on public.supplier_offers (master_product_id, effective_unit_cost)
  where is_current;
create index supplier_offers_org_idx on public.supplier_offers (org_id, imported_at desc);
create index supplier_offers_import_idx on public.supplier_offers (import_id);
create index supplier_offers_history_idx
  on public.supplier_offers (supplier_product_id, imported_at desc);

-- ---------------------------------------------------------------------------
-- match_rules — user-confirmed mappings, replayed on every future import
-- ---------------------------------------------------------------------------
create table public.match_rules (
  id                  uuid primary key default gen_random_uuid(),
  org_id              uuid not null references public.organizations(id) on delete cascade,
  supplier_id         uuid not null references public.suppliers(id) on delete cascade,
  supplier_sku_norm   text,
  normalized_name     text,
  master_product_id   uuid not null references public.master_products(id) on delete cascade,
  created_by          uuid references auth.users(id) on delete set null,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  -- A rule must key on exactly one of the two.
  constraint match_rules_one_key check (
    (supplier_sku_norm is not null and normalized_name is null)
    or (supplier_sku_norm is null and normalized_name is not null)
  )
);

create unique index match_rules_sku_key
  on public.match_rules (supplier_id, supplier_sku_norm)
  where supplier_sku_norm is not null;
create unique index match_rules_name_key
  on public.match_rules (supplier_id, normalized_name)
  where normalized_name is not null;
create index match_rules_org_idx on public.match_rules (org_id);

create trigger match_rules_set_updated_at
  before update on public.match_rules
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- exchange_rates — per organisation, manually maintained in the MVP
-- ---------------------------------------------------------------------------
create table public.exchange_rates (
  id            uuid primary key default gen_random_uuid(),
  org_id        uuid not null references public.organizations(id) on delete cascade,
  currency      text not null check (currency ~ '^[A-Z]{3}$'),
  -- Base-currency units per 1 unit of `currency`. EUR -> BAM is 1.95583.
  rate          numeric(18,8) not null check (rate > 0),
  valid_from    date not null default current_date,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (org_id, currency, valid_from)
);

create index exchange_rates_lookup_idx on public.exchange_rates (org_id, currency, valid_from desc);

create trigger exchange_rates_set_updated_at
  before update on public.exchange_rates
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- price_history — append-only record of effective-cost movements
-- ---------------------------------------------------------------------------
create table public.price_history (
  id                    uuid primary key default gen_random_uuid(),
  org_id                uuid not null references public.organizations(id) on delete cascade,
  supplier_id           uuid not null references public.suppliers(id) on delete cascade,
  supplier_product_id   uuid not null references public.supplier_products(id) on delete cascade,
  master_product_id     uuid references public.master_products(id) on delete set null,
  import_id             uuid references public.imports(id) on delete set null,
  previous_cost         numeric(18,6),
  new_cost              numeric(18,6) not null,
  change_pct            numeric(12,4),
  currency              text not null,
  recorded_at           timestamptz not null default now()
);

create index price_history_master_idx on public.price_history (master_product_id, recorded_at desc);
create index price_history_org_idx on public.price_history (org_id, recorded_at desc);
create index price_history_supplier_product_idx
  on public.price_history (supplier_product_id, recorded_at desc);

-- ---------------------------------------------------------------------------
-- purchase orders
-- ---------------------------------------------------------------------------
create table public.purchase_orders (
  id            uuid primary key default gen_random_uuid(),
  org_id        uuid not null references public.organizations(id) on delete cascade,
  supplier_id   uuid not null references public.suppliers(id) on delete restrict,
  order_number  text not null,
  status        public.po_status not null default 'draft',
  currency      text not null check (currency ~ '^[A-Z]{3}$'),
  total_net     numeric(14,2) not null default 0 check (total_net >= 0),
  total_vat     numeric(14,2) not null default 0 check (total_vat >= 0),
  total_gross   numeric(14,2) not null default 0 check (total_gross >= 0),
  notes         text,
  created_by    uuid references auth.users(id) on delete set null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  sent_at       timestamptz,
  unique (org_id, order_number)
);

create index purchase_orders_org_idx on public.purchase_orders (org_id, created_at desc);
create index purchase_orders_supplier_idx on public.purchase_orders (supplier_id, created_at desc);

create trigger purchase_orders_set_updated_at
  before update on public.purchase_orders
  for each row execute function public.set_updated_at();

create table public.purchase_order_items (
  id                  uuid primary key default gen_random_uuid(),
  org_id              uuid not null references public.organizations(id) on delete cascade,
  purchase_order_id   uuid not null references public.purchase_orders(id) on delete cascade,
  master_product_id   uuid references public.master_products(id) on delete set null,
  supplier_product_id uuid references public.supplier_products(id) on delete set null,
  -- Denormalised so a printed order stays correct after a product is renamed.
  product_name        text not null,
  internal_sku        text,
  supplier_sku        text,
  base_unit           text not null,
  quantity            numeric(18,6) not null check (quantity > 0),
  unit_cost           numeric(18,6) not null check (unit_cost >= 0),
  vat_rate            numeric(7,4) not null check (vat_rate between 0 and 100),
  line_net            numeric(14,2) not null check (line_net >= 0),
  line_vat            numeric(14,2) not null check (line_vat >= 0),
  line_gross          numeric(14,2) not null check (line_gross >= 0),
  -- True when the user picked a supplier that was not the cheapest.
  overridden          boolean not null default false,
  cost_vs_cheapest    numeric(18,6) not null default 0,
  created_at          timestamptz not null default now()
);

create index purchase_order_items_order_idx on public.purchase_order_items (purchase_order_id);

-- ---------------------------------------------------------------------------
-- audit_events — who changed what
-- ---------------------------------------------------------------------------
create table public.audit_events (
  id            bigint generated always as identity primary key,
  org_id        uuid not null references public.organizations(id) on delete cascade,
  actor_id      uuid references auth.users(id) on delete set null,
  action        text not null,
  entity_type   text not null,
  entity_id     text,
  -- Deliberately small: never store whole supplier files or price lists here.
  metadata      jsonb not null default '{}'::jsonb,
  created_at    timestamptz not null default now()
);

create index audit_events_org_idx on public.audit_events (org_id, created_at desc);
create index audit_events_entity_idx on public.audit_events (org_id, entity_type, entity_id);

-- ---------------------------------------------------------------------------
-- analytics_events — privacy-conscious internal counters (no third party)
-- ---------------------------------------------------------------------------
create table public.analytics_events (
  id            bigint generated always as identity primary key,
  org_id        uuid references public.organizations(id) on delete cascade,
  user_id       uuid references auth.users(id) on delete set null,
  event         text not null,
  -- Numeric magnitude, e.g. how many rows an import processed.
  value         integer not null default 1,
  -- Never contains product names, prices or file contents.
  properties    jsonb not null default '{}'::jsonb,
  created_at    timestamptz not null default now()
);

create index analytics_events_event_idx on public.analytics_events (event, created_at desc);
create index analytics_events_org_idx on public.analytics_events (org_id, created_at desc);

comment on table public.analytics_events is
  'Internal product counters. Must never contain product names, prices, supplier names or any file content.';
