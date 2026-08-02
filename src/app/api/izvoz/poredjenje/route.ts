/** The full comparison table as CSV, honouring the current filters. */
import { NextResponse } from 'next/server';
import { csvFilename, toCsv } from '@/lib/csv';
import { getOrgContext } from '@/server/auth';
import { loadComparison } from '@/server/comparison';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function GET(request: Request) {
  const context = await getOrgContext();
  if (!context) return NextResponse.json({ error: 'Niste prijavljeni.' }, { status: 401 });

  const url = new URL(request.url);
  const result = await loadComparison(context, {
    search: url.searchParams.get('q') ?? undefined,
    category: url.searchParams.get('kategorija') ?? undefined,
    supplierId: url.searchParams.get('dobavljac') ?? undefined,
    belowMarginOnly: url.searchParams.get('filter') === 'ispod-marze',
    withoutSupplierOnly: url.searchParams.get('filter') === 'bez-dobavljaca',
    pageSize: 200,
  });

  const headers = [
    'Interna šifra',
    'Naziv',
    'Brend',
    'Kategorija',
    'Osnovna jedinica',
    'Prodajna cijena',
    'Prodajna sadrži PDV',
    'Najjeftiniji dobavljač',
    `Efektivna nabavna (${result.baseCurrency})`,
    'Razlika najskuplji−najjeftiniji',
    'Trenutna marža %',
    'Ciljana marža %',
    'Preporučena min. prodajna',
    'Broj ponuda',
    'Nepotvrđenih poklapanja',
    'Zadnje ažuriranje',
  ];

  const rows = result.rows.map((row) => [
    row.internalSku ?? '',
    row.productName,
    row.brand ?? '',
    row.category ?? '',
    row.baseUnit,
    row.salePrice ?? '',
    row.salePriceIncludesVat ? 'da' : 'ne',
    row.cheapestSupplierName ?? '',
    row.cheapestUnitCost?.toString() ?? '',
    row.spread?.toString() ?? '',
    row.currentMarginPct?.toString() ?? '',
    row.targetMarginPct,
    row.recommendedMinSalePrice?.toString() ?? '',
    row.offers.length,
    row.unreviewedOffers,
    row.lastUpdatedAt ?? '',
  ]);

  const csv = toCsv(headers, rows);

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${csvFilename('poredjenje', new Date().toISOString().slice(0, 10))}"`,
      'Cache-Control': 'no-store',
    },
  });
}
