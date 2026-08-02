import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireOrg } from '@/server/auth';
import { OrderStatusControls } from '@/components/order-status';
import { Alert, Badge, Card, CardBody, LinkButton, PageHeader, Td, TableWrap, Th } from '@/components/ui';
import { formatMoney } from '@/lib/money';
import { PO_STATUS_LABELS, type PurchaseOrderStatus } from '@/lib/purchase-orders';
import { bs } from '@/i18n';

export const metadata: Metadata = { title: bs.orders.title };
export const dynamic = 'force-dynamic';

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { supabase, org } = await requireOrg();
  const { id } = await params;

  const { data: order } = await supabase
    .from('purchase_orders')
    .select('*')
    .eq('id', id)
    .eq('org_id', org.id)
    .maybeSingle();
  if (!order) notFound();

  const { data: supplier } = await supabase
    .from('suppliers')
    .select('name, contact_email, contact_phone')
    .eq('id', order.supplier_id)
    .maybeSingle();

  const { data: items } = await supabase
    .from('purchase_order_items')
    .select('*')
    .eq('purchase_order_id', order.id)
    .order('product_name');

  const status = order.status as PurchaseOrderStatus;
  const overriddenCount = (items ?? []).filter((item) => item.overridden).length;

  return (
    <>
      <PageHeader
        title={`${bs.orders.title} ${order.order_number}`}
        description={`${supplier?.name ?? '—'} · ${new Date(order.created_at).toLocaleDateString('bs-BA')}`}
        actions={
          <>
            <LinkButton href={`/api/izvoz/narudzbenica/${order.id}`}>{bs.orders.exportCsv}</LinkButton>
            <LinkButton href={`/narudzbenice/${order.id}/ispis`} target="_blank">
              {bs.orders.printable}
            </LinkButton>
            <LinkButton href="/narudzbenice">{bs.common.back}</LinkButton>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Badge tone={status === 'confirmed' ? 'good' : status === 'cancelled' ? 'bad' : status === 'sent' ? 'warn' : 'neutral'}>
          {PO_STATUS_LABELS[status]}
        </Badge>
        <OrderStatusControls orderId={order.id} status={status} />
      </div>

      {overriddenCount > 0 ? (
        <Alert tone="warn" className="mb-4">
          {overriddenCount} {overriddenCount === 1 ? 'stavka nije' : 'stavki nije'} od najjeftinijeg dobavljača.
        </Alert>
      ) : null}

      <Card title="Stavke">
        <TableWrap caption="Stavke narudžbenice">
          <thead>
            <tr>
              <Th>Šifra</Th>
              <Th>{bs.comparison.product}</Th>
              <Th>JM</Th>
              <Th numeric>{bs.orders.quantity}</Th>
              <Th numeric>{bs.orders.unitCost}</Th>
              <Th numeric>PDV %</Th>
              <Th numeric>{bs.orders.totalNet}</Th>
              <Th numeric>{bs.orders.totalGross}</Th>
            </tr>
          </thead>
          <tbody>
            {(items ?? []).map((item) => (
              <tr key={item.id}>
                <Td>{item.supplier_sku ?? item.internal_sku ?? '—'}</Td>
                <Td>
                  {item.product_name}
                  {item.overridden ? (
                    <Badge tone="warn" className="ml-2">
                      {bs.orders.overriddenBadge}
                    </Badge>
                  ) : null}
                </Td>
                <Td>{item.base_unit}</Td>
                <Td numeric>{item.quantity}</Td>
                <Td numeric>{formatMoney(item.unit_cost, undefined, 4)}</Td>
                <Td numeric>{item.vat_rate}</Td>
                <Td numeric>{formatMoney(item.line_net)}</Td>
                <Td numeric>{formatMoney(item.line_gross)}</Td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="font-semibold">
              <Td colSpan={6}>{bs.common.total}</Td>
              <Td numeric>{formatMoney(order.total_net)}</Td>
              <Td numeric>{formatMoney(order.total_gross, order.currency)}</Td>
            </tr>
          </tfoot>
        </TableWrap>
      </Card>

      {order.notes ? (
        <Card className="mt-4" title={bs.orders.notes}>
          <CardBody>
            <p className="text-sm whitespace-pre-wrap">{order.notes}</p>
          </CardBody>
        </Card>
      ) : null}

      <Card className="mt-4" title={bs.orders.supplier}>
        <CardBody className="text-sm">
          <p className="font-medium">{supplier?.name}</p>
          {supplier?.contact_email ? <p className="text-ink-500">{supplier.contact_email}</p> : null}
          {supplier?.contact_phone ? <p className="text-ink-500">{supplier.contact_phone}</p> : null}
          <p className="mt-2 text-xs text-ink-500">{bs.orders.noEmailNotice}</p>
        </CardBody>
      </Card>

      <p className="mt-4 text-sm">
        <Link href="/narudzbenice" className="text-brand-600 hover:underline">
          ← {bs.orders.title}
        </Link>
      </p>
    </>
  );
}
