import type { Metadata } from 'next';
import { requireOrg } from '@/server/auth';
import { loadComparison } from '@/server/comparison';
import { OrderBuilder } from '@/components/order-builder';
import { Alert, PageHeader } from '@/components/ui';
import { bs } from '@/i18n';

export const metadata: Metadata = { title: bs.orders.create };
export const dynamic = 'force-dynamic';

export default async function NewOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; kategorija?: string }>;
}) {
  const context = await requireOrg();
  const params = await searchParams;

  if (!context.plan.features.purchaseOrders) {
    return (
      <>
        <PageHeader title={bs.orders.create} />
        <Alert tone="warn">Narudžbenice nisu uključene u vaš paket.</Alert>
      </>
    );
  }

  const result = await loadComparison(context, {
    search: params.q,
    category: params.kategorija,
    pageSize: 200,
  });

  const candidates = result.rows
    .filter((row) => row.offers.some((offer) => offer.matchStatus === 'auto_matched' || offer.matchStatus === 'confirmed'))
    .map((row) => ({
      masterProductId: row.masterProductId,
      productName: row.productName,
      internalSku: row.internalSku,
      baseUnit: row.baseUnit,
      category: row.category,
      offers: row.offers
        .filter((offer) => offer.matchStatus === 'auto_matched' || offer.matchStatus === 'confirmed')
        .map((offer) => ({
          supplierId: offer.supplierId,
          supplierName: offer.supplierName,
          unitCost: offer.effectiveUnitCost.toString(),
          isCheapest: offer.isCheapest,
          stockQty: offer.stockQty,
        })),
    }));

  return (
    <>
      <PageHeader title={bs.orders.create} description={bs.orders.selectProducts} />
      <OrderBuilder
        products={candidates}
        baseCurrency={result.baseCurrency}
        categories={result.categories}
        search={params.q ?? ''}
        category={params.kategorija ?? ''}
      />
    </>
  );
}
