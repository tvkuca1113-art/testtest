import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { requireOrg } from '@/server/auth';
import { formatMoney } from '@/lib/money';
import { PO_STATUS_LABELS, type PurchaseOrderStatus } from '@/lib/purchase-orders';
import { bs } from '@/i18n';

export const metadata: Metadata = { title: 'Narudžbenica — ispis' };
export const dynamic = 'force-dynamic';

/**
 * Printable order. Plain semantic HTML with print styles — the browser's own
 * "Save as PDF" is the PDF export, which keeps a PDF library (and its size and
 * font headaches) out of the MVP entirely.
 */
export default async function PrintableOrderPage({ params }: { params: Promise<{ id: string }> }) {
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

  return (
    <main className="print-sheet mx-auto max-w-4xl bg-white p-8">
      <div className="no-print mb-6 rounded border border-ink-200 bg-ink-50 p-3 text-sm">
        Koristite <strong>Ispis</strong> u pregledniku (Ctrl/Cmd + P) i odaberite &quot;Spremi kao PDF&quot; ako vam
        treba PDF.
      </div>

      <header className="mb-6 flex items-start justify-between border-b border-ink-300 pb-4">
        <div>
          <h1 className="text-2xl font-bold">Narudžbenica {order.order_number}</h1>
          <p className="mt-1 text-sm">
            Datum: {new Date(order.created_at).toLocaleDateString('bs-BA')} · Status:{' '}
            {PO_STATUS_LABELS[order.status as PurchaseOrderStatus]}
          </p>
        </div>
        <div className="text-right text-sm">
          <p className="font-semibold">{org.name}</p>
          <p className="text-ink-600">Valuta: {order.currency}</p>
        </div>
      </header>

      <section className="mb-6">
        <h2 className="text-sm font-semibold tracking-wide uppercase">Dobavljač</h2>
        <p className="mt-1 font-medium">{supplier?.name ?? '—'}</p>
        {supplier?.contact_email ? <p className="text-sm">{supplier.contact_email}</p> : null}
        {supplier?.contact_phone ? <p className="text-sm">{supplier.contact_phone}</p> : null}
      </section>

      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">Stavke narudžbenice {order.order_number}</caption>
        <thead>
          <tr className="border-b-2 border-ink-800">
            <th scope="col" className="py-1 text-left">Šifra</th>
            <th scope="col" className="py-1 text-left">Naziv</th>
            <th scope="col" className="py-1 text-left">JM</th>
            <th scope="col" className="py-1 text-right">Količina</th>
            <th scope="col" className="py-1 text-right">Cijena</th>
            <th scope="col" className="py-1 text-right">PDV %</th>
            <th scope="col" className="py-1 text-right">Iznos</th>
          </tr>
        </thead>
        <tbody>
          {(items ?? []).map((item) => (
            <tr key={item.id} className="border-b border-ink-200">
              <td className="py-1">{item.supplier_sku ?? item.internal_sku ?? ''}</td>
              <td className="py-1">{item.product_name}</td>
              <td className="py-1">{item.base_unit}</td>
              <td className="num py-1">{item.quantity}</td>
              <td className="num py-1">{formatMoney(item.unit_cost, undefined, 4)}</td>
              <td className="num py-1">{item.vat_rate}</td>
              <td className="num py-1">{formatMoney(item.line_net)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={6} className="py-1 text-right font-medium">{bs.orders.totalNet}</td>
            <td className="num py-1 font-medium">{formatMoney(order.total_net)}</td>
          </tr>
          <tr>
            <td colSpan={6} className="py-1 text-right font-medium">{bs.orders.totalVat}</td>
            <td className="num py-1 font-medium">{formatMoney(order.total_vat)}</td>
          </tr>
          <tr className="border-t-2 border-ink-800">
            <td colSpan={6} className="py-1 text-right font-bold">{bs.orders.totalGross}</td>
            <td className="num py-1 font-bold">{formatMoney(order.total_gross, order.currency)}</td>
          </tr>
        </tfoot>
      </table>

      {order.notes ? (
        <section className="mt-6">
          <h2 className="text-sm font-semibold tracking-wide uppercase">{bs.orders.notes}</h2>
          <p className="mt-1 text-sm whitespace-pre-wrap">{order.notes}</p>
        </section>
      ) : null}

      <footer className="mt-10 flex justify-between text-sm">
        <div>
          <p className="border-t border-ink-400 pt-1">Naručilac</p>
        </div>
        <div>
          <p className="border-t border-ink-400 pt-1">Dobavljač</p>
        </div>
      </footer>
    </main>
  );
}
