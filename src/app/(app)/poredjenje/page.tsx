import type { Metadata } from 'next';
import Link from 'next/link';
import { requireOrg } from '@/server/auth';
import { loadComparison, type ComparisonRow } from '@/server/comparison';
import { markComparisonViewedAction } from '@/app/actions/settings';
import { ComparisonFilters } from '@/components/comparison-filters';
import {
  Badge,
  Card,
  Disclosure,
  EmptyState,
  LinkButton,
  PageHeader,
  Td,
  TableWrap,
  Th,
} from '@/components/ui';
import { formatMoney, formatPercent } from '@/lib/money';
import { bs } from '@/i18n';

export const metadata: Metadata = { title: bs.comparison.title };
export const dynamic = 'force-dynamic';

interface SearchParams {
  q?: string;
  kategorija?: string;
  dobavljac?: string;
  filter?: string;
  sort?: string;
  str?: string;
}

function formatDate(iso: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('bs-BA', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export default async function ComparisonPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const context = await requireOrg();
  const params = await searchParams;

  const sort =
    params.sort === 'cost' || params.sort === 'margin' || params.sort === 'saving' ? params.sort : 'name';

  const result = await loadComparison(context, {
    search: params.q,
    category: params.kategorija,
    supplierId: params.dobavljac,
    belowMarginOnly: params.filter === 'ispod-marze',
    withoutSupplierOnly: params.filter === 'bez-dobavljaca',
    sort,
    page: Number(params.str) > 0 ? Number(params.str) : 1,
  });

  // Fire-and-forget usage counter; never blocks or breaks the render.
  await markComparisonViewedAction();

  const totalPages = Math.max(1, Math.ceil(result.total / result.pageSize));

  return (
    <>
      <PageHeader
        title={bs.comparison.title}
        description="Efektivna nabavna cijena po osnovnoj jedinici, svedena na istu valutu, bez PDV-a."
        actions={
          <LinkButton href="/narudzbenice/nova" variant="primary">
            {bs.orders.create}
          </LinkButton>
        }
      />

      <ComparisonFilters
        categories={result.categories}
        suppliers={result.suppliers}
        current={{
          q: params.q ?? '',
          kategorija: params.kategorija ?? '',
          dobavljac: params.dobavljac ?? '',
          filter: params.filter ?? '',
          sort,
        }}
      />

      <Card className="mt-4">
        {result.rows.length === 0 ? (
          <EmptyState
            title="Nema rezultata"
            description="Promijenite filtere ili uvezite cjenovnik dobavljača."
            action={<LinkButton href="/uvoz">{bs.imports.upload}</LinkButton>}
          />
        ) : (
          <TableWrap caption={bs.comparison.title}>
            <thead>
              <tr>
                <Th>{bs.comparison.product}</Th>
                <Th numeric>{bs.comparison.salePrice}</Th>
                <Th>{bs.comparison.cheapest}</Th>
                <Th numeric>{bs.comparison.cheapestCost}</Th>
                <Th numeric>{bs.comparison.difference}</Th>
                <Th numeric>{bs.comparison.margin}</Th>
                <Th numeric>{bs.comparison.recommendedPrice}</Th>
                <Th>{bs.comparison.offers}</Th>
                <Th>{bs.comparison.updated}</Th>
              </tr>
            </thead>
            <tbody>
              {result.rows.map((row) => (
                <ComparisonTableRow key={row.masterProductId} row={row} currency={result.baseCurrency} />
              ))}
            </tbody>
          </TableWrap>
        )}
      </Card>

      {totalPages > 1 ? (
        <nav aria-label="Stranice" className="mt-4 flex items-center justify-between text-sm">
          <span className="text-ink-500">
            {bs.common.page} {result.page} {bs.common.of} {totalPages} · {result.total} proizvoda
          </span>
          <div className="flex gap-2">
            {result.page > 1 ? (
              <Link
                href={{ query: { ...params, str: result.page - 1 } }}
                className="rounded border border-ink-300 px-3 py-1 hover:bg-ink-50"
              >
                ← Prethodna
              </Link>
            ) : null}
            {result.page < totalPages ? (
              <Link
                href={{ query: { ...params, str: result.page + 1 } }}
                className="rounded border border-ink-300 px-3 py-1 hover:bg-ink-50"
              >
                Sljedeća →
              </Link>
            ) : null}
          </div>
        </nav>
      ) : null}
    </>
  );
}

function ComparisonTableRow({ row, currency }: { row: ComparisonRow; currency: string }) {
  const marginTone =
    row.currentMarginPct === null
      ? 'neutral'
      : row.currentMarginPct.isNegative()
        ? 'bad'
        : row.marginShortfall !== null
          ? 'warn'
          : 'good';

  return (
    <tr>
      <Td>
        <span className="font-medium text-ink-900">{row.productName}</span>
        <span className="block text-xs text-ink-500">
          {row.internalSku ? `${row.internalSku} · ` : ''}
          {row.baseUnit}
          {row.brand ? ` · ${row.brand}` : ''}
        </span>
        {row.unreviewedOffers > 0 ? (
          <Badge tone="warn" className="mt-1">
            {row.unreviewedOffers} nepotvrđeno poklapanje
          </Badge>
        ) : null}
      </Td>

      <Td numeric>
        {row.salePrice === null ? (
          <span className="text-ink-400">—</span>
        ) : (
          <>
            {formatMoney(row.salePrice)}
            <span className="block text-xs text-ink-400">{row.salePriceIncludesVat ? 'sa PDV' : 'bez PDV'}</span>
          </>
        )}
      </Td>

      <Td>
        {row.cheapestSupplierName ? (
          <span className="font-medium text-good-700">{row.cheapestSupplierName}</span>
        ) : (
          <Badge tone="warn">{bs.comparison.noOffers}</Badge>
        )}
      </Td>

      <Td numeric>
        {row.cheapestUnitCost ? (
          <>
            <span className="font-medium">{formatMoney(row.cheapestUnitCost, undefined, 4)}</span>
            <span className="block text-xs text-ink-400">
              {currency}/{row.baseUnit}
            </span>
          </>
        ) : (
          '—'
        )}
      </Td>

      <Td numeric>
        {row.spread && row.spread.greaterThan(0) ? (
          <span className="text-good-700" title="Razlika između najskuplje i najjeftinije ponude">
            {formatMoney(row.spread, undefined, 4)}
          </span>
        ) : (
          <span className="text-ink-400">—</span>
        )}
      </Td>

      <Td numeric>
        {row.currentMarginPct === null ? (
          <span className="text-ink-400" title={bs.margins.noSalePrice}>
            —
          </span>
        ) : (
          <>
            <Badge tone={marginTone === 'neutral' ? 'neutral' : marginTone}>
              {formatPercent(row.currentMarginPct)}
            </Badge>
            <span className="block text-xs text-ink-400">
              {bs.comparison.targetMargin} {formatPercent(row.targetMarginPct)}
            </span>
          </>
        )}
      </Td>

      <Td numeric>
        {row.recommendedMinSalePrice ? formatMoney(row.recommendedMinSalePrice) : <span className="text-ink-400">—</span>}
      </Td>

      <Td>
        {row.offers.length === 0 ? (
          <span className="text-ink-400">—</span>
        ) : (
          <Disclosure summary={`${row.offers.length} ${row.offers.length === 1 ? 'ponuda' : 'ponuda'}`}>
            <ul className="flex flex-col gap-2">
              {row.offers.map((offer) => (
                <li key={offer.supplierProductId} className="rounded border border-ink-100 bg-ink-50 p-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-xs font-medium text-ink-800">
                      {offer.supplierName}
                      {offer.isCheapest ? <Badge tone="good" className="ml-1">najjeftiniji</Badge> : null}
                      {offer.matchStatus === 'needs_review' ? (
                        <Badge tone="warn" className="ml-1">za pregled</Badge>
                      ) : null}
                    </span>
                    <span className="num text-xs">
                      {formatMoney(offer.effectiveUnitCost, currency, 4)}
                      {offer.deltaVsCheapest.greaterThan(0) ? (
                        <span className="ml-1 text-bad-600">
                          (+{formatMoney(offer.deltaVsCheapest, undefined, 4)})
                        </span>
                      ) : null}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-ink-500">
                    {offer.supplierSku ? `${offer.supplierSku} · ` : ''}
                    {offer.supplierProductName}
                    {offer.stockQty !== null ? ` · ${bs.comparison.stock}: ${offer.stockQty}` : ''}
                  </p>
                  {offer.breakdown.length > 0 ? (
                    <Disclosure summary={bs.comparison.showBreakdown}>
                      <table className="w-full text-xs">
                        <caption className="sr-only">{bs.comparison.breakdownTitle}</caption>
                        <tbody>
                          {offer.breakdown.map((step) => (
                            <tr key={step.key}>
                              <th scope="row" className="py-0.5 pr-2 text-left font-normal text-ink-500">
                                {step.label}
                              </th>
                              <td className="py-0.5 pr-2 font-mono text-ink-600">{step.expression}</td>
                              <td className="num py-0.5 font-medium">{step.value}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </Disclosure>
                  ) : null}
                </li>
              ))}
            </ul>
          </Disclosure>
        )}
      </Td>

      <Td>
        <span className="text-xs text-ink-500">{formatDate(row.lastUpdatedAt)}</span>
      </Td>
    </tr>
  );
}

