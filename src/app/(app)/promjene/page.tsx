import type { Metadata } from 'next';
import { requireOrg } from '@/server/auth';
import { Badge, Card, EmptyState, LinkButton, PageHeader, Td, TableWrap, Th } from '@/components/ui';
import { dec, formatMoney, formatPercent } from '@/lib/money';
import { bs } from '@/i18n';

export const metadata: Metadata = { title: bs.priceChanges.title };
export const dynamic = 'force-dynamic';

const PAGE_SIZE = 100;

export default async function PriceChangesPage({
  searchParams,
}: {
  searchParams: Promise<{ smjer?: string; dani?: string; str?: string }>;
}) {
  const { supabase, org } = await requireOrg();
  const params = await searchParams;
  const days = Number(params.dani) > 0 ? Number(params.dani) : 90;
  const page = Number(params.str) > 0 ? Number(params.str) : 1;
  // Server Component: this renders once per request, so reading the clock here
  // is deterministic for the response. The purity rule cannot distinguish a
  // Server Component from a client one.
  // eslint-disable-next-line react-hooks/purity
  const since = new Date(Date.now() - days * 86_400_000).toISOString();

  let query = supabase
    .from('price_history')
    .select('*', { count: 'exact' })
    .eq('org_id', org.id)
    .not('previous_cost', 'is', null)
    .gte('recorded_at', since)
    .order('recorded_at', { ascending: false });

  if (params.smjer === 'poskupljenja') query = query.gt('change_pct', 0);
  else if (params.smjer === 'pojeftinjenja') query = query.lt('change_pct', 0);

  const from = (page - 1) * PAGE_SIZE;
  const { data: history, count } = await query.range(from, from + PAGE_SIZE - 1);

  const supplierIds = [...new Set((history ?? []).map((row) => row.supplier_id))];
  const productIds = [...new Set((history ?? []).map((row) => row.master_product_id).filter((id): id is string => !!id))];
  const supplierProductIds = [...new Set((history ?? []).map((row) => row.supplier_product_id))];

  const [{ data: suppliers }, { data: products }, { data: supplierProducts }] = await Promise.all([
    supabase.from('suppliers').select('id, name').eq('org_id', org.id).in('id', supplierIds.length ? supplierIds : ['00000000-0000-0000-0000-000000000000']),
    supabase.from('master_products').select('id, name, base_unit').eq('org_id', org.id).in('id', productIds.length ? productIds : ['00000000-0000-0000-0000-000000000000']),
    supabase.from('supplier_products').select('id, original_name').eq('org_id', org.id).in('id', supplierProductIds.length ? supplierProductIds : ['00000000-0000-0000-0000-000000000000']),
  ]);

  const supplierName = new Map((suppliers ?? []).map((s) => [s.id, s.name]));
  const productById = new Map((products ?? []).map((p) => [p.id, p]));
  const supplierProductName = new Map((supplierProducts ?? []).map((sp) => [sp.id, sp.original_name]));

  const totalPages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));

  return (
    <>
      <PageHeader
        title={bs.priceChanges.title}
        description={`${bs.priceChanges.subtitle} Prikazane su promjene u posljednjih ${days} dana.`}
        actions={
          <>
            <LinkButton href="/promjene" variant={!params.smjer ? 'primary' : 'secondary'}>
              {bs.priceChanges.allChanges}
            </LinkButton>
            <LinkButton href="/promjene?smjer=poskupljenja" variant={params.smjer === 'poskupljenja' ? 'primary' : 'secondary'}>
              {bs.priceChanges.increases}
            </LinkButton>
            <LinkButton href="/promjene?smjer=pojeftinjenja" variant={params.smjer === 'pojeftinjenja' ? 'primary' : 'secondary'}>
              {bs.priceChanges.decreases}
            </LinkButton>
          </>
        }
      />

      <Card>
        {(history ?? []).length === 0 ? (
          <EmptyState
            title="Nema zabilježenih promjena"
            description="Promjene se bilježe kada isti dobavljač uveze cjenovnik po drugi put."
          />
        ) : (
          <TableWrap caption={bs.priceChanges.title}>
            <thead>
              <tr>
                <Th>{bs.priceChanges.date}</Th>
                <Th>{bs.priceChanges.supplier}</Th>
                <Th>{bs.priceChanges.product}</Th>
                <Th numeric>{bs.priceChanges.previous}</Th>
                <Th numeric>{bs.priceChanges.current}</Th>
                <Th numeric>{bs.priceChanges.change}</Th>
              </tr>
            </thead>
            <tbody>
              {(history ?? []).map((row) => {
                const product = row.master_product_id ? productById.get(row.master_product_id) : undefined;
                const change = row.change_pct === null ? null : dec(row.change_pct);
                const unusual = change !== null && change.abs().greaterThanOrEqualTo(dec(org.unusual_change_pct));
                return (
                  <tr key={row.id}>
                    <Td>{new Date(row.recorded_at).toLocaleDateString('bs-BA')}</Td>
                    <Td>{supplierName.get(row.supplier_id) ?? '—'}</Td>
                    <Td>
                      <span className="font-medium text-ink-900">
                        {product?.name ?? supplierProductName.get(row.supplier_product_id) ?? '—'}
                      </span>
                      {product ? <span className="block text-xs text-ink-500">po {product.base_unit}</span> : null}
                    </Td>
                    <Td numeric>{row.previous_cost === null ? '—' : formatMoney(row.previous_cost, undefined, 4)}</Td>
                    <Td numeric>{formatMoney(row.new_cost, undefined, 4)}</Td>
                    <Td numeric>
                      {change === null ? (
                        '—'
                      ) : (
                        <Badge tone={unusual ? 'bad' : change.isPositive() ? 'warn' : 'good'}>
                          {change.isPositive() ? '+' : ''}
                          {formatPercent(change)}
                        </Badge>
                      )}
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </TableWrap>
        )}
      </Card>

      {totalPages > 1 ? (
        <p className="mt-4 text-sm text-ink-500">
          {bs.common.page} {page} {bs.common.of} {totalPages} · ukupno {count} promjena
        </p>
      ) : null}
    </>
  );
}
