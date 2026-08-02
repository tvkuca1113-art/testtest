import type { Metadata } from 'next';
import { requireOrg } from '@/server/auth';
import { loadComparison } from '@/server/comparison';
import { Alert, Badge, Card, EmptyState, LinkButton, PageHeader, Td, TableWrap, Th } from '@/components/ui';
import { formatMoney, formatPercent } from '@/lib/money';
import { bs } from '@/i18n';

export const metadata: Metadata = { title: bs.margins.title };
export const dynamic = 'force-dynamic';

export default async function MarginsPage() {
  const context = await requireOrg();

  // Reuse the comparison assembly so margin numbers can never diverge between
  // the two screens.
  const result = await loadComparison(context, { belowMarginOnly: true, sort: 'margin', pageSize: 200 });
  const withoutSalePrice = await loadComparison(context, { pageSize: 200 });
  const missingPrice = withoutSalePrice.rows.filter(
    (row) => row.salePrice === null && row.cheapestUnitCost !== null,
  );

  return (
    <>
      <PageHeader
        title={bs.margins.title}
        description={bs.margins.subtitle}
        actions={<LinkButton href="/poredjenje">{bs.comparison.title}</LinkButton>}
      />

      <Card title="Proizvodi ispod ciljane marže">
        {result.rows.length === 0 ? (
          <EmptyState
            title="Nema proizvoda ispod cilja"
            description="Svi proizvodi sa unesenom prodajnom cijenom dostižu ciljanu maržu."
          />
        ) : (
          <TableWrap caption={bs.margins.title}>
            <thead>
              <tr>
                <Th>{bs.comparison.product}</Th>
                <Th>{bs.comparison.cheapest}</Th>
                <Th numeric>{bs.comparison.cheapestCost}</Th>
                <Th numeric>{bs.comparison.salePrice}</Th>
                <Th numeric>{bs.margins.currentMargin}</Th>
                <Th numeric>{bs.margins.targetMargin}</Th>
                <Th numeric>{bs.margins.shortfall}</Th>
                <Th numeric>{bs.margins.recommendedPrice}</Th>
              </tr>
            </thead>
            <tbody>
              {result.rows.map((row) => (
                <tr key={row.masterProductId}>
                  <Td>
                    <span className="font-medium text-ink-900">{row.productName}</span>
                    <span className="block text-xs text-ink-500">
                      {row.internalSku ? `${row.internalSku} · ` : ''}
                      {row.baseUnit}
                    </span>
                  </Td>
                  <Td>{row.cheapestSupplierName ?? '—'}</Td>
                  <Td numeric>
                    {row.cheapestUnitCost ? formatMoney(row.cheapestUnitCost, undefined, 4) : '—'}
                  </Td>
                  <Td numeric>{row.salePrice ? formatMoney(row.salePrice) : '—'}</Td>
                  <Td numeric>
                    {row.currentMarginPct ? (
                      <Badge tone={row.currentMarginPct.isNegative() ? 'bad' : 'warn'}>
                        {formatPercent(row.currentMarginPct)}
                      </Badge>
                    ) : (
                      '—'
                    )}
                  </Td>
                  <Td numeric>{formatPercent(row.targetMarginPct)}</Td>
                  <Td numeric>
                    {row.marginShortfall ? (
                      <span className="text-bad-600">−{formatPercent(row.marginShortfall)}</span>
                    ) : (
                      '—'
                    )}
                  </Td>
                  <Td numeric>
                    {row.recommendedMinSalePrice ? (
                      <span className="font-medium">
                        {formatMoney(row.recommendedMinSalePrice, result.baseCurrency)}
                      </span>
                    ) : (
                      '—'
                    )}
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </Card>

      {missingPrice.length > 0 ? (
        <Card className="mt-4" title={bs.margins.noSalePrice} description="Marža se ne može izračunati bez prodajne cijene.">
          <TableWrap caption={bs.margins.noSalePrice}>
            <thead>
              <tr>
                <Th>{bs.comparison.product}</Th>
                <Th numeric>{bs.comparison.cheapestCost}</Th>
                <Th numeric>{bs.margins.targetMargin}</Th>
                <Th numeric>{bs.margins.recommendedPrice}</Th>
              </tr>
            </thead>
            <tbody>
              {missingPrice.slice(0, 50).map((row) => (
                <tr key={row.masterProductId}>
                  <Td>{row.productName}</Td>
                  <Td numeric>{row.cheapestUnitCost ? formatMoney(row.cheapestUnitCost, undefined, 4) : '—'}</Td>
                  <Td numeric>{formatPercent(row.targetMarginPct)}</Td>
                  <Td numeric>
                    {row.recommendedMinSalePrice
                      ? formatMoney(row.recommendedMinSalePrice, result.baseCurrency)
                      : '—'}
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </Card>
      ) : null}

      <Alert tone="info" className="mt-4">
        Marža se računa u odnosu na neto prodajnu cijenu (marža na prodajnu cijenu), što je uobičajena praksa u
        maloprodaji u regiji. Nabavna cijena je uvijek neto i preračunata u {result.baseCurrency}.
      </Alert>
    </>
  );
}
