import type { Metadata } from 'next';
import Link from 'next/link';
import { requireOrg } from '@/server/auth';
import { loadDashboard } from '@/server/dashboard';
import { Alert, Badge, Card, CardBody, EmptyState, LinkButton, PageHeader, Stat, Td, TableWrap, Th } from '@/components/ui';
import { formatMoney } from '@/lib/money';
import { bs } from '@/i18n';

export const metadata: Metadata = { title: bs.dashboard.title };
export const dynamic = 'force-dynamic';

const IMPORT_STATUS_LABELS: Record<string, string> = {
  uploaded: 'Učitano',
  mapping: 'Mapiranje',
  processing: 'Obrada',
  completed: 'Završeno',
  partially_failed: 'Djelimično',
  failed: 'Greška',
  cancelled: 'Otkazano',
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('bs-BA', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export default async function DashboardPage() {
  const context = await requireOrg();
  const data = await loadDashboard(context);

  const showGettingStarted = !data.hasAnyImport;

  return (
    <>
      <PageHeader
        title={bs.dashboard.title}
        description={bs.tagline}
        actions={<LinkButton href="/uvoz" variant="primary">{bs.imports.upload}</LinkButton>}
      />

      {showGettingStarted ? (
        <Card title={bs.dashboard.getStarted} className="mb-6">
          <CardBody>
            <ol className="flex flex-col gap-2 text-sm">
              <li className="flex items-center gap-2">
                <Badge tone={data.supplierCount > 0 ? 'good' : 'neutral'}>1</Badge>
                <Link href="/dobavljaci" className="text-brand-600 hover:underline">
                  {bs.dashboard.step1}
                </Link>
                {data.supplierCount > 0 ? <span className="text-ink-500">— {data.supplierCount} dodano</span> : null}
              </li>
              <li className="flex items-center gap-2">
                <Badge tone="neutral">2</Badge>
                <Link href="/uvoz" className="text-brand-600 hover:underline">
                  {bs.dashboard.step2}
                </Link>
              </li>
              <li className="flex items-center gap-2">
                <Badge tone="neutral">3</Badge>
                <span className="text-ink-600">{bs.dashboard.step3}</span>
              </li>
              <li className="flex items-center gap-2">
                <Badge tone="neutral">4</Badge>
                <span className="text-ink-600">{bs.dashboard.step4}</span>
              </li>
            </ol>
          </CardBody>
        </Card>
      ) : null}

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat
          label={bs.dashboard.priceIncreases}
          value={data.priceIncreases}
          tone={data.priceIncreases > 0 ? 'bad' : 'neutral'}
          hint="posljednjih 30 dana"
          href="/promjene?smjer=poskupljenja"
        />
        <Stat
          label={bs.dashboard.priceDecreases}
          value={data.priceDecreases}
          tone={data.priceDecreases > 0 ? 'good' : 'neutral'}
          hint="posljednjih 30 dana"
          href="/promjene?smjer=pojeftinjenja"
        />
        <Stat
          label={bs.dashboard.lowMargin}
          value={data.lowMarginCount}
          tone={data.lowMarginCount > 0 ? 'warn' : 'neutral'}
          href="/marze"
        />
        <Stat
          label={bs.dashboard.unresolvedMatches}
          value={data.unresolvedMatches}
          tone={data.unresolvedMatches > 0 ? 'warn' : 'good'}
          href="/poklapanja"
        />
        <Stat
          label={bs.dashboard.noSupplier}
          value={data.noSupplierCount}
          tone={data.noSupplierCount > 0 ? 'warn' : 'neutral'}
          href="/poredjenje?filter=bez-dobavljaca"
        />
        <Stat label={bs.nav.dobavljaci} value={data.supplierCount} href="/dobavljaci" />
        <Stat label={bs.nav.proizvodi} value={data.productCount} href="/proizvodi" />
        <Stat
          label={bs.dashboard.potentialSavings}
          value={formatMoney(data.potentialSaving, context.org.base_currency)}
          hint={bs.dashboard.potentialSavingsHint}
          tone={data.potentialSaving.greaterThan(0) ? 'good' : 'neutral'}
          href="/poredjenje"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title={bs.dashboard.latestImports} actions={<Link href="/uvoz" className="text-xs text-brand-600 hover:underline">Svi uvozi</Link>}>
          {data.latestImports.length === 0 ? (
            <EmptyState
              title="Još nema uvoza"
              description="Dodajte dobavljača i učitajte njegov cjenovnik."
              action={<LinkButton href="/uvoz">{bs.imports.upload}</LinkButton>}
            />
          ) : (
            <TableWrap caption={bs.dashboard.latestImports}>
              <thead>
                <tr>
                  <Th>{bs.imports.supplier}</Th>
                  <Th>{bs.imports.file}</Th>
                  <Th>{bs.imports.status}</Th>
                  <Th numeric>{bs.imports.imported}</Th>
                  <Th numeric>{bs.imports.needsReview}</Th>
                  <Th>Datum</Th>
                </tr>
              </thead>
              <tbody>
                {data.latestImports.map((row) => (
                  <tr key={row.id}>
                    <Td>{row.supplierName}</Td>
                    <Td className="max-w-45 truncate" title={row.filename}>
                      <Link href={`/uvoz/${row.id}`} className="text-brand-600 hover:underline">
                        {row.filename}
                      </Link>
                    </Td>
                    <Td>
                      <Badge
                        tone={
                          row.status === 'completed'
                            ? 'good'
                            : row.status === 'failed'
                              ? 'bad'
                              : row.status === 'partially_failed'
                                ? 'warn'
                                : 'neutral'
                        }
                      >
                        {IMPORT_STATUS_LABELS[row.status] ?? row.status}
                      </Badge>
                    </Td>
                    <Td numeric>{row.importedRows}</Td>
                    <Td numeric>{row.reviewRows}</Td>
                    <Td>{formatDate(row.createdAt)}</Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
          )}
        </Card>

        <Card title="Upozorenja" description="Pravila su podesiva u Postavkama.">
          {data.alerts.length === 0 ? (
            <EmptyState title="Nema aktivnih upozorenja" description="Cijene i marže su u očekivanim okvirima." />
          ) : (
            <CardBody className="flex flex-col gap-2">
              {data.alerts.map((alert, i) => (
                <Alert
                  key={`${alert.code}-${alert.masterProductId ?? alert.supplierId ?? i}`}
                  tone={alert.severity === 'critical' ? 'bad' : alert.severity === 'warning' ? 'warn' : 'info'}
                  title={alert.title}
                >
                  {alert.detail}
                </Alert>
              ))}
            </CardBody>
          )}
        </Card>
      </div>
    </>
  );
}
