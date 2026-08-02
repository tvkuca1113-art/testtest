import type { Metadata } from 'next';
import { requireOrg } from '@/server/auth';
import { ProductList } from '@/components/product-list';
import { Alert, PageHeader } from '@/components/ui';
import { allUnitCodes } from '@/lib/units';
import { bs } from '@/i18n';

export const metadata: Metadata = { title: bs.products.title };
export const dynamic = 'force-dynamic';

const PAGE_SIZE = 50;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; str?: string }>;
}) {
  const { supabase, org, isOwner, plan } = await requireOrg();
  const params = await searchParams;
  const page = Number(params.str) > 0 ? Number(params.str) : 1;

  let query = supabase
    .from('master_products')
    .select('*', { count: 'exact' })
    .eq('org_id', org.id)
    .order('name');

  if (params.q) {
    const safe = params.q.replace(/[(),*]/g, ' ').trim();
    if (safe) {
      query = query.or(`name.ilike.%${safe}%,internal_sku.ilike.%${safe}%,brand.ilike.%${safe}%,ean.ilike.%${safe}%`);
    }
  }

  const from = (page - 1) * PAGE_SIZE;
  const { data: products, count, error } = await query.range(from, from + PAGE_SIZE - 1);

  if (error) {
    return (
      <>
        <PageHeader title={bs.products.title} />
        <Alert tone="bad">{bs.errors.database}</Alert>
      </>
    );
  }

  const productIds = (products ?? []).map((p) => p.id);
  const offerCounts = new Map<string, number>();
  if (productIds.length > 0) {
    const { data: offers } = await supabase
      .from('v_current_offers')
      .select('master_product_id')
      .eq('org_id', org.id)
      .in('master_product_id', productIds);
    for (const offer of offers ?? []) {
      if (!offer.master_product_id) continue;
      offerCounts.set(offer.master_product_id, (offerCounts.get(offer.master_product_id) ?? 0) + 1);
    }
  }

  return (
    <>
      <PageHeader
        title={bs.products.title}
        description={`${count ?? 0} od ${plan.maxMasterProducts} dozvoljenih u paketu "${plan.name}".`}
      />
      <ProductList
        products={products ?? []}
        offerCounts={Object.fromEntries(offerCounts)}
        unitCodes={allUnitCodes()}
        canDelete={isOwner}
        total={count ?? 0}
        page={page}
        pageSize={PAGE_SIZE}
        search={params.q ?? ''}
        baseCurrency={org.base_currency}
        defaultVatRate={org.default_vat_rate}
        defaultTargetMargin={org.default_target_margin}
        atLimit={(count ?? 0) >= plan.maxMasterProducts}
      />
    </>
  );
}
