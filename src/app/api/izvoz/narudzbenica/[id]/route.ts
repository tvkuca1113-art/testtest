/** Purchase order as CSV. Every cell goes through the formula-injection guard. */
import { NextResponse } from 'next/server';
import { csvFilename, toCsv } from '@/lib/csv';
import { getOrgContext } from '@/server/auth';
import { recordAnalytics, recordAudit } from '@/server/audit';

export const runtime = 'nodejs';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const context = await getOrgContext();
  if (!context) return NextResponse.json({ error: 'Niste prijavljeni.' }, { status: 401 });
  const { supabase, org, user } = context;
  const { id } = await params;

  const { data: order } = await supabase
    .from('purchase_orders')
    .select('*')
    .eq('id', id)
    .eq('org_id', org.id)
    .maybeSingle();
  if (!order) return NextResponse.json({ error: 'Narudžbenica nije pronađena.' }, { status: 404 });

  const { data: supplier } = await supabase
    .from('suppliers')
    .select('name')
    .eq('id', order.supplier_id)
    .maybeSingle();

  const { data: items } = await supabase
    .from('purchase_order_items')
    .select('*')
    .eq('purchase_order_id', order.id)
    .order('product_name');

  const headers = [
    'Broj narudžbenice',
    'Dobavljač',
    'Šifra dobavljača',
    'Interna šifra',
    'Naziv',
    'Jedinica mjere',
    'Količina',
    'Jedinična cijena (bez PDV)',
    'PDV %',
    'Iznos bez PDV',
    'Iznos PDV',
    'Iznos sa PDV',
    'Valuta',
  ];

  const rows = (items ?? []).map((item) => [
    order.order_number,
    supplier?.name ?? '',
    item.supplier_sku ?? '',
    item.internal_sku ?? '',
    item.product_name,
    item.base_unit,
    item.quantity,
    item.unit_cost,
    item.vat_rate,
    item.line_net,
    item.line_vat,
    item.line_gross,
    order.currency,
  ]);

  rows.push([]);
  rows.push(['', '', '', '', 'UKUPNO', '', '', '', '', order.total_net, order.total_vat, order.total_gross, order.currency]);

  const csv = toCsv(headers, rows);

  await recordAudit(supabase, {
    orgId: org.id,
    actorId: user.id,
    action: 'purchase_order.exported',
    entityType: 'purchase_order',
    entityId: order.id,
    metadata: { format: 'csv' },
  });
  await recordAnalytics(supabase, 'purchase_order_exported', { orgId: org.id, userId: user.id });

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${csvFilename(`narudzbenica-${order.order_number}`, new Date().toISOString().slice(0, 10))}"`,
      'Cache-Control': 'no-store',
    },
  });
}
