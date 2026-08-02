import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireOrg } from '@/server/auth';
import { Alert, Badge, Card, CardBody, LinkButton, PageHeader, Td, TableWrap, Th } from '@/components/ui';
import { FIELD_BY_KEY, type StandardField } from '@/lib/import/fields';
import { bs } from '@/i18n';

export const metadata: Metadata = { title: bs.imports.title };
export const dynamic = 'force-dynamic';

export default async function ImportDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { supabase, org } = await requireOrg();
  const { id } = await params;

  const { data: record } = await supabase
    .from('imports')
    .select('*')
    .eq('id', id)
    .eq('org_id', org.id)
    .maybeSingle();
  if (!record) notFound();

  const { data: supplier } = await supabase
    .from('suppliers')
    .select('name')
    .eq('id', record.supplier_id)
    .maybeSingle();

  const { data: problemRows } = await supabase
    .from('import_rows')
    .select('row_number, outcome, issues, raw_values')
    .eq('import_id', record.id)
    .order('row_number')
    .limit(200);

  const headers = Array.isArray(record.source_headers) ? (record.source_headers as unknown[]).map(String) : [];
  const mapping = (record.column_mapping ?? {}) as Partial<Record<StandardField, number>>;

  return (
    <>
      <PageHeader
        title={`Uvoz: ${record.original_filename}`}
        description={`${supplier?.name ?? 'nepoznat dobavljač'} · ${new Date(record.created_at).toLocaleString('bs-BA')}`}
        actions={
          <>
            {record.rejected_rows + record.duplicate_rows > 0 ? (
              <LinkButton href={`/api/izvoz/odbijeni-redovi/${record.id}`}>{bs.imports.downloadRejected}</LinkButton>
            ) : null}
            <LinkButton href="/uvoz">{bs.common.back}</LinkButton>
          </>
        }
      />

      {record.error_message ? (
        <Alert tone={record.status === 'failed' ? 'bad' : 'warn'} className="mb-4">
          {record.error_message}
        </Alert>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Rezultat">
          <CardBody>
            <dl className="grid grid-cols-2 gap-2 text-sm">
              <dt className="text-ink-500">{bs.imports.rows}</dt>
              <dd className="num">{record.total_rows}</dd>
              <dt className="text-ink-500">{bs.imports.imported}</dt>
              <dd className="num">{record.imported_rows}</dd>
              <dt className="text-ink-500">{bs.imports.rejected}</dt>
              <dd className="num">{record.rejected_rows}</dd>
              <dt className="text-ink-500">{bs.imports.duplicates}</dt>
              <dd className="num">{record.duplicate_rows}</dd>
              <dt className="text-ink-500">{bs.imports.autoMatched}</dt>
              <dd className="num">{record.auto_matched_rows}</dd>
              <dt className="text-ink-500">{bs.imports.needsReview}</dt>
              <dd className="num">{record.review_rows}</dd>
              <dt className="text-ink-500">{bs.imports.unmatched}</dt>
              <dd className="num">{record.unmatched_rows}</dd>
            </dl>
          </CardBody>
        </Card>

        <Card title="Datoteka">
          <CardBody>
            <dl className="grid grid-cols-2 gap-2 text-sm">
              <dt className="text-ink-500">Format</dt>
              <dd>{record.file_format.toUpperCase()}</dd>
              <dt className="text-ink-500">Veličina</dt>
              <dd className="num">{(record.file_size_bytes / 1024).toFixed(0)} KB</dd>
              {record.delimiter ? (
                <>
                  <dt className="text-ink-500">Razdjelnik</dt>
                  <dd>&quot;{record.delimiter}&quot;</dd>
                </>
              ) : null}
              {record.encoding ? (
                <>
                  <dt className="text-ink-500">Kodiranje</dt>
                  <dd>{record.encoding}</dd>
                </>
              ) : null}
              {record.sheet_name ? (
                <>
                  <dt className="text-ink-500">List</dt>
                  <dd>{record.sheet_name}</dd>
                </>
              ) : null}
              {record.valid_from ? (
                <>
                  <dt className="text-ink-500">Vrijedi od</dt>
                  <dd>{record.valid_from}</dd>
                </>
              ) : null}
            </dl>
            <p className="mt-3 text-xs text-ink-500">
              Sama datoteka se ne čuva na serveru — sačuvani su samo obrađeni podaci.
            </p>
          </CardBody>
        </Card>

        <Card title="Korišteno mapiranje kolona">
          <CardBody>
            {Object.keys(mapping).length === 0 ? (
              <p className="text-sm text-ink-500">{bs.common.empty}</p>
            ) : (
              <dl className="grid grid-cols-2 gap-1 text-sm">
                {Object.entries(mapping).map(([field, columnIndex]) => (
                  <div key={field} className="contents">
                    <dt className="text-ink-500">{FIELD_BY_KEY[field as StandardField]?.label ?? field}</dt>
                    <dd className="truncate">{headers[Number(columnIndex)] ?? `kolona ${Number(columnIndex) + 1}`}</dd>
                  </div>
                ))}
              </dl>
            )}
          </CardBody>
        </Card>
      </div>

      <Card
        className="mt-4"
        title="Odbijeni i duplirani redovi"
        description="Prikazano je prvih 200. Preuzmite CSV za potpun spisak."
      >
        {(problemRows ?? []).length === 0 ? (
          <CardBody>
            <p className="text-sm text-ink-500">Svi redovi su uspješno obrađeni.</p>
          </CardBody>
        ) : (
          <TableWrap caption="Odbijeni redovi">
            <thead>
              <tr>
                <Th numeric>Red</Th>
                <Th>Ishod</Th>
                <Th>Razlog</Th>
                <Th>Sadržaj reda</Th>
              </tr>
            </thead>
            <tbody>
              {(problemRows ?? []).map((row) => {
                const issues = Array.isArray(row.issues) ? row.issues : [];
                const values = Array.isArray(row.raw_values) ? row.raw_values : [];
                return (
                  <tr key={`${row.row_number}-${row.outcome}`}>
                    <Td numeric>{row.row_number}</Td>
                    <Td>
                      <Badge tone={row.outcome === 'duplicate' ? 'warn' : 'bad'}>
                        {row.outcome === 'duplicate' ? 'duplikat' : 'odbijen'}
                      </Badge>
                    </Td>
                    <Td>
                      <ul className="flex flex-col gap-0.5 text-xs">
                        {issues.map((issue, i) => (
                          <li key={i}>
                            {typeof issue === 'object' && issue !== null && 'message' in issue
                              ? String((issue as { message: unknown }).message)
                              : String(issue)}
                          </li>
                        ))}
                      </ul>
                    </Td>
                    <Td className="max-w-125 truncate text-xs text-ink-500">
                      {values.map((value) => (value === null ? '' : String(value))).join(' | ')}
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </TableWrap>
        )}
      </Card>

      <p className="mt-4 text-sm">
        <Link href="/poklapanja" className="text-brand-600 hover:underline">
          Otvori red za pregled poklapanja →
        </Link>
      </p>
    </>
  );
}
