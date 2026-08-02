-- ============================================================================
-- CjenikSync — 0003 views and RPC helpers
--
-- Views use `security_invoker = on` so the caller's RLS policies apply. Without
-- it a view would run as its owner and leak across organisations.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- v_current_offers — the newest priced snapshot of every supplier product
-- ---------------------------------------------------------------------------
create view public.v_current_offers
with (security_invoker = on)
as
select
  o.id                        as offer_id,
  o.org_id,
  o.supplier_id,
  s.name                      as supplier_name,
  o.supplier_product_id,
  sp.supplier_sku,
  sp.original_name            as supplier_product_name,
  sp.match_status,
  sp.match_confidence,
  sp.match_method,
  o.master_product_id,
  o.base_unit,
  o.source_unit,
  o.pack_qty,
  o.net_unit_price,
  o.vat_rate,
  o.discount_pct,
  o.currency,
  o.exchange_rate,
  o.effective_unit_cost,
  o.effective_gross_unit_cost,
  o.cost_breakdown,
  o.stock_qty,
  o.valid_from,
  o.imported_at,
  o.import_id
from public.supplier_offers o
join public.suppliers s on s.id = o.supplier_id
join public.supplier_products sp on sp.id = o.supplier_product_id
where o.is_current;

-- ---------------------------------------------------------------------------
-- v_product_comparison — one row per master product, with the cheapest offer
-- already resolved. This is what the comparison screen and the dashboard read.
--
-- Only offers whose match is auto_matched or confirmed count towards the
-- cheapest price: a needs_review link is a guess and must not silently drive a
-- purchasing decision.
-- ---------------------------------------------------------------------------
create view public.v_product_comparison
with (security_invoker = on)
as
with trusted as (
  select o.*
  from public.v_current_offers o
  where o.master_product_id is not null
    and o.match_status in ('auto_matched', 'confirmed')
),
ranked as (
  select
    t.*,
    row_number() over (
      partition by t.master_product_id
      order by t.effective_unit_cost asc, t.supplier_name asc
    ) as cost_rank,
    count(*) over (partition by t.master_product_id) as offer_count,
    max(t.effective_unit_cost) over (partition by t.master_product_id) as highest_cost,
    max(t.imported_at) over (partition by t.master_product_id) as last_offer_at
  from trusted t
)
select
  mp.id                       as master_product_id,
  mp.org_id,
  mp.internal_sku,
  mp.name                     as product_name,
  mp.brand,
  mp.category,
  mp.base_unit,
  mp.ean,
  mp.current_sale_price,
  mp.sale_price_includes_vat,
  mp.vat_rate,
  mp.min_margin_pct,
  mp.is_active,
  r.supplier_id               as cheapest_supplier_id,
  r.supplier_name             as cheapest_supplier_name,
  r.supplier_product_id       as cheapest_supplier_product_id,
  r.effective_unit_cost       as cheapest_unit_cost,
  r.currency                  as cheapest_currency,
  r.stock_qty                 as cheapest_stock_qty,
  r.imported_at               as cheapest_imported_at,
  r.highest_cost,
  coalesce(r.offer_count, 0)  as offer_count,
  r.last_offer_at
from public.master_products mp
left join ranked r
  on r.master_product_id = mp.id
 and r.cost_rank = 1;

-- ---------------------------------------------------------------------------
-- create_organization — bootstraps org + owner membership + default FX rates
--
-- SECURITY DEFINER because the three inserts must succeed together; doing them
-- from the client would leave a half-created organisation if the second call
-- failed. The function pins `created_by` to auth.uid(), so a caller cannot
-- create an organisation on somebody else's behalf.
-- ---------------------------------------------------------------------------
create or replace function public.create_organization(
  org_name text,
  org_base_currency text default 'BAM'
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  new_org_id uuid;
  caller uuid := auth.uid();
begin
  if caller is null then
    raise exception 'Niste prijavljeni.' using errcode = '28000';
  end if;
  if org_name is null or length(trim(org_name)) < 2 then
    raise exception 'Naziv organizacije mora imati barem 2 znaka.' using errcode = 'check_violation';
  end if;
  if org_base_currency !~ '^[A-Z]{3}$' then
    raise exception 'Valuta mora biti troslovna oznaka, npr. BAM.' using errcode = 'check_violation';
  end if;

  insert into public.organizations (name, base_currency, created_by)
  values (trim(org_name), org_base_currency, caller)
  returning id into new_org_id;

  insert into public.memberships (org_id, user_id, role)
  values (new_org_id, caller, 'owner');

  -- The BAM/EUR peg is fixed by law in Bosnia and Herzegovina, so seeding it is
  -- safe. Every other rate must be entered by the user.
  if org_base_currency = 'BAM' then
    insert into public.exchange_rates (org_id, currency, rate)
    values (new_org_id, 'EUR', 1.95583);
  end if;

  insert into public.audit_events (org_id, actor_id, action, entity_type, entity_id, metadata)
  values (new_org_id, caller, 'organization.created', 'organization', new_org_id::text,
          jsonb_build_object('base_currency', org_base_currency));

  return new_org_id;
end;
$$;

revoke all on function public.create_organization(text, text) from public;
grant execute on function public.create_organization(text, text) to authenticated;

-- ---------------------------------------------------------------------------
-- refresh_current_offers — re-point `is_current` after an import is deleted
--
-- Deleting an import cascades its offers away, which can leave a supplier
-- product with no current offer at all. This restores the newest remaining one.
-- ---------------------------------------------------------------------------
create or replace function public.refresh_current_offers(target_org uuid)
returns integer
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  touched integer := 0;
begin
  if not public.is_org_member(target_org) then
    raise exception 'Nemate pristup ovoj organizaciji.' using errcode = '42501';
  end if;

  -- Clear stale flags, then set exactly one current offer per supplier product.
  update public.supplier_offers
  set is_current = false
  where org_id = target_org and is_current;

  with newest as (
    select distinct on (supplier_product_id) id
    from public.supplier_offers
    where org_id = target_org
    order by supplier_product_id, imported_at desc, created_at desc, id desc
  )
  update public.supplier_offers o
  set is_current = true
  from newest n
  where o.id = n.id;

  get diagnostics touched = row_count;
  return touched;
end;
$$;

grant execute on function public.refresh_current_offers(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- next_order_number — sequential, human-friendly, per organisation and year
-- ---------------------------------------------------------------------------
create or replace function public.next_order_number(target_org uuid)
returns text
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  year_prefix text := to_char(now(), 'YYYY');
  next_seq integer;
begin
  if not public.is_org_member(target_org) then
    raise exception 'Nemate pristup ovoj organizaciji.' using errcode = '42501';
  end if;

  select coalesce(max(substring(order_number from '\d+$')::integer), 0) + 1
  into next_seq
  from public.purchase_orders
  where org_id = target_org
    and order_number like year_prefix || '-%';

  return year_prefix || '-' || lpad(next_seq::text, 4, '0');
end;
$$;

grant execute on function public.next_order_number(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- delete_organization_data — the "delete everything" path required by GDPR-style
-- erasure requests. Owners only. Cascades do the work; this exists so the app
-- has one auditable entry point.
-- ---------------------------------------------------------------------------
create or replace function public.delete_organization(target_org uuid)
returns void
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
begin
  if not public.is_org_owner(target_org) then
    raise exception 'Samo vlasnik može obrisati organizaciju.' using errcode = '42501';
  end if;
  delete from public.organizations where id = target_org;
end;
$$;

grant execute on function public.delete_organization(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- org_usage — the counters the plan limiter checks before every create
-- ---------------------------------------------------------------------------
create or replace function public.org_usage(target_org uuid)
returns table (
  suppliers integer,
  master_products integer,
  imports_this_month integer,
  members integer
)
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  select
    (select count(*)::integer from public.suppliers s
      where s.org_id = target_org and s.is_active),
    (select count(*)::integer from public.master_products p
      where p.org_id = target_org and p.is_active),
    (select count(*)::integer from public.imports i
      where i.org_id = target_org
        and i.created_at >= date_trunc('month', now())
        and i.status in ('completed', 'partially_failed', 'processing')),
    (select count(*)::integer from public.memberships m
      where m.org_id = target_org);
$$;

grant execute on function public.org_usage(uuid) to authenticated;

grant select on public.v_current_offers to authenticated;
grant select on public.v_product_comparison to authenticated;
revoke all on public.v_current_offers from anon;
revoke all on public.v_product_comparison from anon;
