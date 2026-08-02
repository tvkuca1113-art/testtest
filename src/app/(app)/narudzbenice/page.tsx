import type { Metadata } from 'next';
import Link from 'next/link';
import { requireOrg } from '@/server/auth';
import { Alert, Badge, Card, EmptyState, LinkButton, PageHeader, Td, TableWrap, Th } from '@/components/ui';
import { formatMoney } from '@/lib/money';
import { PO_STATUS_LABELS, type PurchaseOrderStatus } from '@/lib/purchase-orders';
import { bs } from '@/i18n';

export const metadata: Metadata = { title: bs.orders.title };
export const dynamic = 'force-dynamic';

const STATUS_TONE: Record<PurchaseOrderStatus, 'good' | 'warn' | 'bad' | 'neutral'> = {
  draft: 'neutral',
  sent: 'warn',
  confirmed: 'good',
  cancelled: 'bad',
};

export default async function OrdersPage() {
  const { supabase, org, plan } = await requireOrg();

  if (!plan.features.purchaseOrders) {
    return (
      <>
        <PageHeader title={bs.orders.title} />
        <Alert tone="warn">
          Narudžbenice nisu uključene u paket &quot;{plan.name}&quot;.{' '}
          <Link href="/postavke" className="underline">
            Pogledajte pakete
          </Link>
          .
        </Alert>
      </>
    );
  }

  const { data: orders } = await supabase
    .from('purchase_orders')
    .select('*')
    .eq('org_id', org.id)
    .order('created_at', { ascending: false })
    .limit(100);

  const { data: suppliers } = await supabase.from('suppliers').select('id, name').eq('org_id', org.id);
  const supplierName = new Map((suppliers ?? []).map((s) => [s.id, s.name]));

  return (
    <>
      <PageHeader
        title={bs.orders.title}
        description={bs.orders.noEmailNotice}
        actions={<LinkButton href="/narudzbenice/nova" variant="primary">{bs.orders.create}</LinkButton>}
      />

      <Card>
        {(orders ?? []).length === 0 ? (
          <EmptyState
            title="Nema narudžbenica"
            description="Odaberite proizvode i količine, a CjenikSync će složiti nacrt po dobavljaču."
            action={<LinkButton href="/narudzbenice/nova" variant="primary">{bs.orders.create}</LinkButton>}
          />
        ) : (
          <TableWrap caption={bs.orders.title}>
            <thead>
              <tr>
                <Th>{bs.orders.orderNumber}</Th>
                <Th>{bs.orders.supplier}</Th>
                <Th>{bs.orders.status}</Th>
                <Th numeric>{bs.orders.totalNet}</Th>
                <Th numeric>{bs.orders.totalVat}</Th>
                <Th numeric>{bs.orders.totalGross}</Th>
                <Th>Datum</Th>
              </tr>
            </thead>
            <tbody>
              {(orders ?? []).map((order) => (
                <tr key={order.id}>
                  <Td>
                    <Link href={`/narudzbenice/${order.id}`} className="font-medium text-brand-600 hover:underline">
                      {order.order_number}
                    </Link>
                  </Td>
                  <Td>{supplierName.get(order.supplier_id) ?? '—'}</Td>
                  <Td>
                    <Badge tone={STATUS_TONE[order.status as PurchaseOrderStatus]}>
                      {PO_STATUS_LABELS[order.status as PurchaseOrderStatus]}
                    </Badge>
                  </Td>
                  <Td numeric>{formatMoney(order.total_net)}</Td>
                  <Td numeric>{formatMoney(order.total_vat)}</Td>
                  <Td numeric>{formatMoney(order.total_gross, order.currency)}</Td>
                  <Td>{new Date(order.created_at).toLocaleDateString('bs-BA')}</Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </Card>
    </>
  );
}
