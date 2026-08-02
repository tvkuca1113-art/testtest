-- ============================================================================
-- RLS regression suite.
--
-- Proves the property the whole product depends on: an organisation can never
-- see or touch another organisation's suppliers, products, prices or orders.
--
-- Run with:  npm run test:db
-- Any failed assertion aborts the script with a non-zero exit code.
--
-- Note on style: assertions go through helper FUNCTIONS rather than DO blocks,
-- because psql does not substitute :variables inside dollar-quoted bodies.
-- ============================================================================
\set ON_ERROR_STOP on
\set QUIET on

create or replace function public.assert(condition boolean, description text)
returns void
language plpgsql
as $$
begin
  if condition is not true then
    raise exception 'FAIL: %', description;
  end if;
  raise notice 'ok   %', description;
end;
$$;

-- Runs `statement` and requires the database to refuse it outright. Covers
-- RLS denials (42501), trigger guards (check_violation) and the uniqueness
-- constraints the matching engine depends on (unique_violation).
create or replace function public.assert_denied(statement text, description text)
returns void
language plpgsql
as $$
begin
  execute statement;
  raise exception 'FAIL: % (statement succeeded but should have been refused)', description;
exception
  when insufficient_privilege or check_violation or unique_violation then
    raise notice 'ok   %', description;
end;
$$;

-- Runs `statement` and requires it to affect zero rows (the shape an RLS-
-- filtered UPDATE/DELETE takes: not an error, simply nothing visible).
create or replace function public.assert_no_rows(statement text, description text)
returns void
language plpgsql
as $$
declare
  affected integer;
begin
  execute statement;
  get diagnostics affected = row_count;
  if affected <> 0 then
    raise exception 'FAIL: % (% rows affected)', description, affected;
  end if;
  raise notice 'ok   %', description;
end;
$$;

-- ---------------------------------------------------------------------------
-- fixtures: two organisations that must never see each other
-- ---------------------------------------------------------------------------
insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'ana@alfa.ba'),
  ('22222222-2222-2222-2222-222222222222', 'boris@beta.ba'),
  ('33333333-3333-3333-3333-333333333333', 'clan@alfa.ba')
on conflict do nothing;

set role authenticated;
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
select public.create_organization('Alfa Instalacije', 'BAM') as alfa_id \gset

set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
select public.create_organization('Beta Trgovina', 'BAM') as beta_id \gset

\set QUIET off
\pset tuples_only on
\o /dev/null
\warn '--- 1. organisation visibility ---'
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';

select public.assert(
  (select count(*) from public.organizations) = 1,
  'Ana sees exactly one organisation');
select public.assert(
  (select count(*) from public.organizations where id = :'beta_id') = 0,
  'Ana cannot see Beta');
select public.assert(
  (select role::text from public.memberships where org_id = :'alfa_id' and user_id = auth.uid()) = 'owner',
  'the organisation creator becomes its owner');
select public.assert(
  (select count(*) from public.exchange_rates where org_id = :'alfa_id' and currency = 'EUR') = 1,
  'the BAM/EUR peg is seeded for a new BAM organisation');

\warn ''
\warn '--- 2. suppliers and products are isolated ---'
insert into public.suppliers (org_id, name) values (:'alfa_id', 'Termo Plus d.o.o.');
insert into public.master_products (org_id, name, internal_sku, base_unit)
values (:'alfa_id', 'PPR cijev 20x3.4', 'PPR-20', 'm');

set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
insert into public.suppliers (org_id, name) values (:'beta_id', 'Beta Dobavljač');
insert into public.master_products (org_id, name, internal_sku, base_unit)
values (:'beta_id', 'Radijator 600x800', 'RAD-1', 'kom');

select public.assert(
  (select count(*) from public.suppliers) = 1,
  'Boris sees only his own supplier');
select public.assert(
  (select count(*) from public.master_products) = 1,
  'Boris sees only his own products');
select public.assert(
  (select count(*) from public.suppliers where org_id = :'alfa_id') = 0,
  'Boris cannot read Alfa suppliers even when he knows the org id');

\warn ''
\warn '--- 3. cross-organisation writes are refused ---'
select public.assert_denied(
  format('insert into public.suppliers (org_id, name) values (%L, %L)', :'alfa_id', 'Ukradeni dobavljac'),
  'Boris cannot insert a supplier into Alfa');
select public.assert_denied(
  format('insert into public.master_products (org_id, name, base_unit) values (%L, %L, %L)',
         :'alfa_id', 'Ukradeni proizvod', 'kom'),
  'Boris cannot insert a product into Alfa');
select public.assert_no_rows(
  format('update public.master_products set name = %L where org_id = %L', 'Preimenovano', :'alfa_id'),
  'Boris cannot update Alfa products');
select public.assert_no_rows(
  format('delete from public.suppliers where org_id = %L', :'alfa_id'),
  'Boris cannot delete Alfa suppliers');
select public.assert_denied(
  format('select public.refresh_current_offers(%L)', :'alfa_id'),
  'Boris cannot run refresh_current_offers on Alfa');
select public.assert_denied(
  format('select public.next_order_number(%L)', :'alfa_id'),
  'Boris cannot draw an order number from Alfa');

\warn ''
\warn '--- 4. members can work, owners can administer ---'
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
insert into public.memberships (org_id, user_id, role)
values (:'alfa_id', '33333333-3333-3333-3333-333333333333', 'member');

set request.jwt.claim.sub = '33333333-3333-3333-3333-333333333333';
select public.assert(
  (select count(*) from public.suppliers where org_id = :'alfa_id') = 1,
  'a member can read the organisation suppliers');
select public.assert_denied(
  format('insert into public.suppliers (org_id, name) values (%L, %L)', :'alfa_id', 'Novi dobavljac'),
  'a member cannot create a supplier');
-- An UPDATE the policy rejects is FILTERED to zero rows rather than raising:
-- the row is simply not visible for update. Both shapes are safe; assert the
-- one Postgres actually produces.
select public.assert_no_rows(
  format('update public.organizations set plan = %L where id = %L', 'business', :'alfa_id'),
  'a member cannot change the plan');
select public.assert_denied(
  format('insert into public.exchange_rates (org_id, currency, rate) values (%L, %L, 1.5)', :'alfa_id', 'USD'),
  'a member cannot change exchange rates');
select public.assert_no_rows(
  format('delete from public.organizations where id = %L', :'alfa_id'),
  'a member cannot delete the organisation');

-- A member CAN do the daily work: create products and review matches.
insert into public.master_products (org_id, name, base_unit)
values (:'alfa_id', 'Kuglični ventil 1/2', 'kom');
select public.assert(true, 'a member can create a master product');

\warn ''
\warn '--- 5. the last owner cannot be removed ---'
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
select public.assert_denied(
  format('delete from public.memberships where org_id = %L and role = %L', :'alfa_id', 'owner'),
  'the last owner cannot be removed');
select public.assert_denied(
  format('update public.memberships set role = %L where org_id = %L and role = %L',
         'member', :'alfa_id', 'owner'),
  'the last owner cannot be demoted');


\warn ''
\warn '--- 6. uniqueness the matching engine relies on ---'
select public.assert_denied(
  format('insert into public.master_products (org_id, name, internal_sku, base_unit) values (%L, %L, %L, %L)',
         :'alfa_id', 'Duplikat', 'ppr-20', 'm'),
  'internal SKU is unique per organisation, case-insensitively');

insert into public.master_products (org_id, name, ean, base_unit)
values (:'alfa_id', 'EAN A', '4006381333931', 'kom');
select public.assert_denied(
  format('insert into public.master_products (org_id, name, ean, base_unit) values (%L, %L, %L, %L)',
         :'alfa_id', 'EAN B', '4006381333931', 'kom'),
  'EAN is unique per organisation');

-- The same SKU in a DIFFERENT organisation is fine.
set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
insert into public.master_products (org_id, name, internal_sku, base_unit)
values (:'beta_id', 'Beta PPR', 'PPR-20', 'm');
select public.assert(true, 'the same internal SKU may exist in another organisation');

\warn ''
\warn '--- 7. exactly one current offer per supplier product ---'
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
insert into public.imports (org_id, supplier_id, original_filename, file_format, file_size_bytes, status)
select :'alfa_id', s.id, 'cjenovnik.csv', 'csv', 1234, 'completed'
from public.suppliers s where s.org_id = :'alfa_id' limit 1;

insert into public.supplier_products (org_id, supplier_id, supplier_sku, supplier_sku_norm, original_name, normalized_name)
select :'alfa_id', s.id, 'A-1', 'A1', 'PPR CIJEV 20', 'ppr cijev 20'
from public.suppliers s where s.org_id = :'alfa_id' limit 1;

insert into public.supplier_offers (
  org_id, supplier_id, supplier_product_id, import_id, source_unit, base_unit, pack_qty,
  net_unit_price, gross_unit_price, vat_rate, currency, exchange_rate,
  effective_unit_cost, effective_gross_unit_cost, is_current)
select :'alfa_id', sp.supplier_id, sp.id, i.id, 'kom', 'm', 4, 8, 9.36, 17, 'BAM', 1, 2, 2.34, true
from public.supplier_products sp, public.imports i
where sp.org_id = :'alfa_id' and i.org_id = :'alfa_id' limit 1;

select public.assert_denied(
  format($q$
    insert into public.supplier_offers (
      org_id, supplier_id, supplier_product_id, import_id, source_unit, base_unit, pack_qty,
      net_unit_price, gross_unit_price, vat_rate, currency, exchange_rate,
      effective_unit_cost, effective_gross_unit_cost, is_current)
    select %L, sp.supplier_id, sp.id, i.id, 'kom', 'm', 4, 9, 10.53, 17, 'BAM', 1, 2.25, 2.6325, true
    from public.supplier_products sp, public.imports i
    where sp.org_id = %L and i.org_id = %L limit 1
  $q$, :'alfa_id', :'alfa_id', :'alfa_id'),
  'only one current offer per supplier product');

\warn ''
\warn '--- 8. the comparison view only trusts reviewed matches ---'
update public.supplier_products sp
set master_product_id = mp.id, match_status = 'needs_review', match_confidence = 0.7
from public.master_products mp
where sp.org_id = :'alfa_id' and mp.org_id = :'alfa_id' and mp.internal_sku = 'PPR-20';

update public.supplier_offers o
set master_product_id = sp.master_product_id
from public.supplier_products sp
where o.supplier_product_id = sp.id and o.org_id = :'alfa_id';

select public.assert(
  (select count(*) from public.v_product_comparison
    where org_id = :'alfa_id' and cheapest_supplier_id is not null) = 0,
  'a needs_review match never drives the cheapest-supplier column');

update public.supplier_products set match_status = 'confirmed' where org_id = :'alfa_id';
select public.assert(
  (select count(*) from public.v_product_comparison
    where org_id = :'alfa_id' and cheapest_supplier_id is not null) = 1,
  'a confirmed match appears in the comparison view');
select public.assert(
  (select cheapest_unit_cost from public.v_product_comparison
    where org_id = :'alfa_id' and cheapest_supplier_id is not null) = 2,
  'the comparison view reports the stored effective unit cost');

set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
select public.assert(
  (select count(*) from public.v_product_comparison where org_id = :'alfa_id') = 0,
  'the comparison view is invisible across organisations');
select public.assert(
  (select count(*) from public.v_current_offers) = 0,
  'the current-offers view is invisible across organisations');

\warn ''
\warn '--- 9. deleting an import cleans up and restores current offers ---'
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
delete from public.imports where org_id = :'alfa_id';
select public.assert(
  (select count(*) from public.supplier_offers where org_id = :'alfa_id') = 0,
  'deleting an import removes its price snapshots');
select public.assert(
  (select count(*) from public.supplier_products where org_id = :'alfa_id') = 1,
  'deleting an import keeps the supplier product and its confirmed match');

\warn ''
\warn '--- 10. anonymous visitors see nothing ---'
reset role;
set role anon;
select public.assert_denied('select 1 from public.suppliers', 'anonymous visitors cannot query suppliers');
select public.assert_denied('select 1 from public.master_products', 'anonymous visitors cannot query products');
select public.assert_denied('select 1 from public.supplier_offers', 'anonymous visitors cannot query prices');

reset role;
reset request.jwt.claim.sub;

drop function public.assert(boolean, text);
drop function public.assert_denied(text, text);
drop function public.assert_no_rows(text, text);

\warn ''
\warn '===================================='
\warn '  RLS suite passed'
\warn '===================================='
