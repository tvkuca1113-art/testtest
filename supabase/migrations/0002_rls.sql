-- ============================================================================
-- CjenikSync — 0002 row level security
--
-- Model: one tenancy axis, `org_id`. A row is visible when the caller is a
-- member of that organisation. Writes that change the organisation's shape
-- (settings, suppliers, users, billing) additionally require the owner role.
--
-- The membership lookups are SECURITY DEFINER functions. This is not a
-- convenience — a policy on `memberships` that queries `memberships` would
-- recurse infinitely. SECURITY DEFINER runs the lookup with RLS bypassed and a
-- pinned search_path, which is the supported way out.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- helper functions
-- ---------------------------------------------------------------------------
create or replace function public.is_org_member(target_org uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.memberships m
    where m.org_id = target_org
      and m.user_id = auth.uid()
  );
$$;

create or replace function public.is_org_owner(target_org uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.memberships m
    where m.org_id = target_org
      and m.user_id = auth.uid()
      and m.role = 'owner'
  );
$$;

revoke all on function public.is_org_member(uuid) from public;
revoke all on function public.is_org_owner(uuid) from public;
grant execute on function public.is_org_member(uuid) to authenticated;
grant execute on function public.is_org_owner(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- enable RLS everywhere. No table is left open.
-- ---------------------------------------------------------------------------
alter table public.profiles             enable row level security;
alter table public.organizations        enable row level security;
alter table public.memberships          enable row level security;
alter table public.suppliers            enable row level security;
alter table public.master_products      enable row level security;
alter table public.imports              enable row level security;
alter table public.import_rows          enable row level security;
alter table public.column_mappings      enable row level security;
alter table public.supplier_products    enable row level security;
alter table public.supplier_offers      enable row level security;
alter table public.match_rules          enable row level security;
alter table public.exchange_rates       enable row level security;
alter table public.price_history        enable row level security;
alter table public.purchase_orders      enable row level security;
alter table public.purchase_order_items enable row level security;
alter table public.audit_events         enable row level security;
alter table public.analytics_events     enable row level security;

-- Force RLS for table owners too, so a mistake in a SECURITY DEFINER function
-- cannot quietly read across organisations.
alter table public.suppliers            force row level security;
alter table public.master_products      force row level security;
alter table public.supplier_products    force row level security;
alter table public.supplier_offers      force row level security;
alter table public.imports              force row level security;
alter table public.import_rows          force row level security;
alter table public.match_rules          force row level security;
alter table public.price_history        force row level security;
alter table public.purchase_orders      force row level security;
alter table public.purchase_order_items force row level security;

-- ---------------------------------------------------------------------------
-- profiles: a user sees their own profile, plus the profiles of people who
-- share an organisation with them (needed to show "uploaded by X").
-- ---------------------------------------------------------------------------
create policy profiles_select_self on public.profiles
  for select to authenticated
  using (
    id = auth.uid()
    or exists (
      select 1
      from public.memberships mine
      join public.memberships theirs on theirs.org_id = mine.org_id
      where mine.user_id = auth.uid()
        and theirs.user_id = public.profiles.id
    )
  );

create policy profiles_update_self on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- ---------------------------------------------------------------------------
-- organizations
-- ---------------------------------------------------------------------------
create policy organizations_select on public.organizations
  for select to authenticated
  using (public.is_org_member(id));

-- Anyone signed in may create an organisation, but only as themselves.
create policy organizations_insert on public.organizations
  for insert to authenticated
  with check (created_by = auth.uid());

create policy organizations_update_owner on public.organizations
  for update to authenticated
  using (public.is_org_owner(id))
  with check (public.is_org_owner(id));

create policy organizations_delete_owner on public.organizations
  for delete to authenticated
  using (public.is_org_owner(id));

-- ---------------------------------------------------------------------------
-- memberships
-- ---------------------------------------------------------------------------
create policy memberships_select on public.memberships
  for select to authenticated
  using (user_id = auth.uid() or public.is_org_member(org_id));

-- Two ways a membership may be created:
--  1. the organisation's creator bootstrapping themselves as owner;
--  2. an existing owner adding somebody.
create policy memberships_insert on public.memberships
  for insert to authenticated
  with check (
    public.is_org_owner(org_id)
    or (
      user_id = auth.uid()
      and role = 'owner'
      and exists (
        select 1 from public.organizations o
        where o.id = org_id
          and o.created_by = auth.uid()
      )
      and not exists (
        select 1 from public.memberships existing
        where existing.org_id = memberships.org_id
      )
    )
  );

create policy memberships_update_owner on public.memberships
  for update to authenticated
  using (public.is_org_owner(org_id))
  with check (public.is_org_owner(org_id));

-- An owner may remove members; anyone may remove themselves. The
-- prevent_last_owner_removal trigger still blocks removing the final owner.
create policy memberships_delete on public.memberships
  for delete to authenticated
  using (public.is_org_owner(org_id) or user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- suppliers — owners manage, members read
-- ---------------------------------------------------------------------------
create policy suppliers_select on public.suppliers
  for select to authenticated
  using (public.is_org_member(org_id));

create policy suppliers_insert_owner on public.suppliers
  for insert to authenticated
  with check (public.is_org_owner(org_id));

create policy suppliers_update_owner on public.suppliers
  for update to authenticated
  using (public.is_org_owner(org_id))
  with check (public.is_org_owner(org_id));

create policy suppliers_delete_owner on public.suppliers
  for delete to authenticated
  using (public.is_org_owner(org_id));

-- ---------------------------------------------------------------------------
-- master_products — members may create and edit products (that is the daily
-- work of reviewing matches); only owners may delete.
-- ---------------------------------------------------------------------------
create policy master_products_select on public.master_products
  for select to authenticated
  using (public.is_org_member(org_id));

create policy master_products_insert on public.master_products
  for insert to authenticated
  with check (public.is_org_member(org_id));

create policy master_products_update on public.master_products
  for update to authenticated
  using (public.is_org_member(org_id))
  with check (public.is_org_member(org_id));

create policy master_products_delete_owner on public.master_products
  for delete to authenticated
  using (public.is_org_owner(org_id));

-- ---------------------------------------------------------------------------
-- imports and import rows — members upload; owners may delete an import
-- ---------------------------------------------------------------------------
create policy imports_select on public.imports
  for select to authenticated
  using (public.is_org_member(org_id));

create policy imports_insert on public.imports
  for insert to authenticated
  with check (public.is_org_member(org_id));

create policy imports_update on public.imports
  for update to authenticated
  using (public.is_org_member(org_id))
  with check (public.is_org_member(org_id));

create policy imports_delete_owner on public.imports
  for delete to authenticated
  using (public.is_org_owner(org_id));

create policy import_rows_select on public.import_rows
  for select to authenticated
  using (public.is_org_member(org_id));

create policy import_rows_insert on public.import_rows
  for insert to authenticated
  with check (public.is_org_member(org_id));

create policy import_rows_delete on public.import_rows
  for delete to authenticated
  using (public.is_org_member(org_id));

-- ---------------------------------------------------------------------------
-- column_mappings
-- ---------------------------------------------------------------------------
create policy column_mappings_select on public.column_mappings
  for select to authenticated
  using (public.is_org_member(org_id));

create policy column_mappings_write on public.column_mappings
  for all to authenticated
  using (public.is_org_member(org_id))
  with check (public.is_org_member(org_id));

-- ---------------------------------------------------------------------------
-- supplier_products / supplier_offers — the core data, members work with it
-- ---------------------------------------------------------------------------
create policy supplier_products_select on public.supplier_products
  for select to authenticated
  using (public.is_org_member(org_id));

create policy supplier_products_write on public.supplier_products
  for all to authenticated
  using (public.is_org_member(org_id))
  with check (public.is_org_member(org_id));

create policy supplier_offers_select on public.supplier_offers
  for select to authenticated
  using (public.is_org_member(org_id));

create policy supplier_offers_write on public.supplier_offers
  for all to authenticated
  using (public.is_org_member(org_id))
  with check (public.is_org_member(org_id));

-- ---------------------------------------------------------------------------
-- match_rules — created by reviewers, so members may write them
-- ---------------------------------------------------------------------------
create policy match_rules_select on public.match_rules
  for select to authenticated
  using (public.is_org_member(org_id));

create policy match_rules_write on public.match_rules
  for all to authenticated
  using (public.is_org_member(org_id))
  with check (public.is_org_member(org_id));

-- ---------------------------------------------------------------------------
-- exchange_rates — an organisation-wide financial setting, owners only
-- ---------------------------------------------------------------------------
create policy exchange_rates_select on public.exchange_rates
  for select to authenticated
  using (public.is_org_member(org_id));

create policy exchange_rates_write_owner on public.exchange_rates
  for all to authenticated
  using (public.is_org_owner(org_id))
  with check (public.is_org_owner(org_id));

-- ---------------------------------------------------------------------------
-- price_history — append only from the application; never edited by hand
-- ---------------------------------------------------------------------------
create policy price_history_select on public.price_history
  for select to authenticated
  using (public.is_org_member(org_id));

create policy price_history_insert on public.price_history
  for insert to authenticated
  with check (public.is_org_member(org_id));

create policy price_history_delete_owner on public.price_history
  for delete to authenticated
  using (public.is_org_owner(org_id));

-- ---------------------------------------------------------------------------
-- purchase orders
-- ---------------------------------------------------------------------------
create policy purchase_orders_select on public.purchase_orders
  for select to authenticated
  using (public.is_org_member(org_id));

create policy purchase_orders_write on public.purchase_orders
  for all to authenticated
  using (public.is_org_member(org_id))
  with check (public.is_org_member(org_id));

create policy purchase_order_items_select on public.purchase_order_items
  for select to authenticated
  using (public.is_org_member(org_id));

create policy purchase_order_items_write on public.purchase_order_items
  for all to authenticated
  using (public.is_org_member(org_id))
  with check (public.is_org_member(org_id));

-- ---------------------------------------------------------------------------
-- audit_events — readable by members, insert-only, never updated or deleted
-- ---------------------------------------------------------------------------
create policy audit_events_select on public.audit_events
  for select to authenticated
  using (public.is_org_member(org_id));

create policy audit_events_insert on public.audit_events
  for insert to authenticated
  with check (public.is_org_member(org_id));

-- ---------------------------------------------------------------------------
-- analytics_events — an organisation reads its own counters. Cross-organisation
-- aggregation for the founder happens with the service role, which bypasses RLS.
-- ---------------------------------------------------------------------------
create policy analytics_events_select on public.analytics_events
  for select to authenticated
  using (org_id is not null and public.is_org_member(org_id));

create policy analytics_events_insert on public.analytics_events
  for insert to authenticated
  with check (org_id is null or public.is_org_member(org_id));

-- ---------------------------------------------------------------------------
-- Nothing is reachable by anonymous visitors.
-- ---------------------------------------------------------------------------
revoke all on all tables in schema public from anon;
revoke all on all sequences in schema public from anon;

-- ---------------------------------------------------------------------------
-- Explicit table privileges. Supabase's default privileges usually grant these
-- already, but stating them keeps the migration self-contained and makes the
-- intent reviewable: authenticated users get DML, gated by the policies above;
-- anon gets nothing.
-- ---------------------------------------------------------------------------
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
