'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Alert, Badge, Button, Card, CardBody, Checkbox, Field, Input, Select, Td, TableWrap, Th } from '@/components/ui';
import { bs } from '@/i18n';

export interface FieldOption {
  key: string;
  label: string;
  hint: string;
}

interface PreviewResponse {
  importId: string;
  headers: string[];
  previewRows: (string | number | boolean | null)[][];
  totalRows: number;
  totalRowsInFile: number;
  truncated: boolean;
  format: string;
  delimiter: string | null;
  encoding: string | null;
  mapping: Record<string, number>;
  reusedTemplate: boolean;
  headersChanged: boolean;
  duplicateOf: { id: string; createdAt: string } | null;
}

interface ImportSummary {
  importId: string;
  totalRows: number;
  importedRows: number;
  rejectedRows: number;
  duplicateRows: number;
  autoMatchedRows: number;
  reviewRows: number;
  unmatchedRows: number;
  createdProducts: number;
  priceChanges: number;
  aiCalls: number;
  aiErrors: string[];
  truncated: boolean;
  warnings: string[];
}

type Step = 'upload' | 'mapping' | 'done';

export function ImportWizard({
  suppliers,
  fields,
  requiredHint,
  catalogueIsEmpty,
  aiAvailable,
}: {
  suppliers: { id: string; name: string }[];
  fields: FieldOption[];
  requiredHint: string;
  catalogueIsEmpty: boolean;
  aiAvailable: boolean;
}) {
  const router = useRouter();
  const [step, setStep] = useState<Step>('upload');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // The File object is held in memory between the two steps — see the note in
  // src/server/import-pipeline.ts about deliberately not persisting uploads.
  const [file, setFile] = useState<File | null>(null);
  const [supplierId, setSupplierId] = useState(suppliers[0]?.id ?? '');
  const [preview, setPreview] = useState<PreviewResponse | null>(null);
  const [mapping, setMapping] = useState<Record<string, number>>({});
  const [summary, setSummary] = useState<ImportSummary | null>(null);
  const [createMissing, setCreateMissing] = useState(catalogueIsEmpty);
  const [useAi, setUseAi] = useState(false);
  const [saveTemplate, setSaveTemplate] = useState(true);
  const [validFrom, setValidFrom] = useState('');

  async function handleUpload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (!file) {
      setError('Odaberite datoteku.');
      return;
    }
    if (!supplierId) {
      setError('Odaberite dobavljača.');
      return;
    }

    setBusy(true);
    try {
      const body = new FormData();
      body.set('supplierId', supplierId);
      body.set('file', file);
      const response = await fetch('/api/uvoz/pregled', { method: 'POST', body });
      const payload = (await response.json()) as PreviewResponse & { error?: string };
      if (!response.ok) {
        setError(payload.error ?? 'Datoteku nije moguće pročitati.');
        return;
      }
      setPreview(payload);
      setMapping(payload.mapping ?? {});
      setStep('mapping');
    } catch {
      setError('Veza sa serverom nije uspjela. Pokušajte ponovo.');
    } finally {
      setBusy(false);
    }
  }

  async function handleProcess(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (!file || !preview) return;

    if (mapping.name === undefined) {
      setError('Kolona "Naziv proizvoda" je obavezna.');
      return;
    }
    if (mapping.net_price === undefined && mapping.gross_price === undefined) {
      setError('Mapirajte barem jednu cijenu — neto ili bruto.');
      return;
    }

    setBusy(true);
    try {
      const body = new FormData();
      body.set('importId', preview.importId);
      body.set('file', file);
      body.set('mapping', JSON.stringify(mapping));
      body.set('createMissingProducts', createMissing ? 'true' : 'false');
      body.set('useAi', useAi ? 'true' : 'false');
      body.set('saveTemplate', saveTemplate ? 'true' : 'false');
      if (validFrom) body.set('validFrom', validFrom);

      const response = await fetch('/api/uvoz/obrada', { method: 'POST', body });
      const payload = (await response.json()) as { summary?: ImportSummary; error?: string };
      if (!response.ok || !payload.summary) {
        setError(payload.error ?? 'Uvoz nije uspio.');
        return;
      }
      setSummary(payload.summary);
      setStep('done');
      router.refresh();
    } catch {
      setError('Veza sa serverom nije uspjela tokom uvoza.');
    } finally {
      setBusy(false);
    }
  }

  function setField(fieldKey: string, columnIndex: string) {
    setMapping((current) => {
      const next = { ...current };
      if (columnIndex === '') delete next[fieldKey];
      else next[fieldKey] = Number(columnIndex);
      return next;
    });
  }

  if (suppliers.length === 0) {
    return (
      <Card>
        <CardBody>
          <Alert tone="warn" title="Nema dobavljača">
            Prvo dodajte dobavljača u odjeljku Dobavljači, pa se vratite ovdje.
          </Alert>
        </CardBody>
      </Card>
    );
  }

  /* ── step 3: result ────────────────────────────────────────────────────── */
  if (step === 'done' && summary) {
    return (
      <Card title="Uvoz je završen">
        <CardBody className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Metric label={bs.imports.imported} value={summary.importedRows} tone="good" />
            <Metric label={bs.imports.autoMatched} value={summary.autoMatchedRows} tone="good" />
            <Metric label={bs.imports.needsReview} value={summary.reviewRows} tone={summary.reviewRows > 0 ? 'warn' : 'neutral'} />
            <Metric label={bs.imports.rejected} value={summary.rejectedRows} tone={summary.rejectedRows > 0 ? 'bad' : 'neutral'} />
            <Metric label={bs.imports.duplicates} value={summary.duplicateRows} />
            <Metric label="Novi proizvodi" value={summary.createdProducts} />
            <Metric label="Promjene cijena" value={summary.priceChanges} />
            <Metric label={bs.imports.unmatched} value={summary.unmatchedRows} />
          </div>

          {summary.warnings.map((warning, i) => (
            <Alert key={i} tone="warn">
              {warning}
            </Alert>
          ))}
          {summary.aiErrors.map((aiError, i) => (
            <Alert key={`ai-${i}`} tone="warn" title="AI pomoć nije bila dostupna">
              {aiError} Uvoz i poređenje su svejedno završeni — nesigurne stavke su u redu za pregled.
            </Alert>
          ))}

          <div className="flex flex-wrap gap-2">
            {summary.rejectedRows > 0 || summary.duplicateRows > 0 ? (
              <a
                href={`/api/izvoz/odbijeni-redovi/${summary.importId}`}
                className="inline-flex items-center rounded-md border border-ink-300 bg-white px-3 py-2 text-sm font-medium text-ink-700 hover:bg-ink-50"
              >
                {bs.imports.downloadRejected}
              </a>
            ) : null}
            {summary.reviewRows > 0 || summary.unmatchedRows > 0 ? (
              <a
                href="/poklapanja"
                className="inline-flex items-center rounded-md bg-brand-600 px-3 py-2 text-sm font-medium text-white hover:bg-brand-700"
              >
                Pregledaj poklapanja ({summary.reviewRows + summary.unmatchedRows})
              </a>
            ) : (
              <a
                href="/poredjenje"
                className="inline-flex items-center rounded-md bg-brand-600 px-3 py-2 text-sm font-medium text-white hover:bg-brand-700"
              >
                Otvori poređenje
              </a>
            )}
            <Button
              variant="secondary"
              onClick={() => {
                setStep('upload');
                setFile(null);
                setPreview(null);
                setSummary(null);
              }}
            >
              Novi uvoz
            </Button>
          </div>
        </CardBody>
      </Card>
    );
  }

  /* ── step 2: mapping ───────────────────────────────────────────────────── */
  if (step === 'mapping' && preview) {
    const usedColumns = new Set(Object.values(mapping));
    return (
      <div className="flex flex-col gap-4">
        {error ? <Alert tone="bad">{error}</Alert> : null}
        {preview.reusedTemplate ? <Alert tone="good">{bs.imports.reusedMapping}</Alert> : null}
        {preview.headersChanged ? <Alert tone="warn">{bs.imports.headersChanged}</Alert> : null}
        {preview.truncated ? (
          <Alert tone="warn">
            {bs.imports.truncated} Datoteka ima {preview.totalRowsInFile} redova, obrađuje se {preview.totalRows}.
          </Alert>
        ) : null}
        {preview.duplicateOf ? (
          <Alert tone="warn">
            Identična datoteka je već uvezena{' '}
            {new Date(preview.duplicateOf.createdAt).toLocaleDateString('bs-BA')}. Nastavak će prepisati trenutne
            cijene ovog dobavljača.
          </Alert>
        ) : null}

        <Card title={bs.imports.preview} description={`${preview.format.toUpperCase()}${preview.delimiter ? ` · razdjelnik "${preview.delimiter}"` : ''}${preview.encoding ? ` · ${preview.encoding}` : ''} · ${preview.totalRows} redova`}>
          <TableWrap caption={bs.imports.preview}>
            <thead>
              <tr>
                {preview.headers.map((header, i) => (
                  <Th key={i}>
                    {header || <span className="text-ink-400">kolona {i + 1}</span>}
                  </Th>
                ))}
              </tr>
            </thead>
            <tbody>
              {preview.previewRows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {preview.headers.map((_, colIndex) => (
                    <Td key={colIndex} className="max-w-60 truncate text-xs">
                      {row[colIndex] === null || row[colIndex] === undefined ? '' : String(row[colIndex])}
                    </Td>
                  ))}
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </Card>

        <form onSubmit={handleProcess}>
          <Card title={bs.imports.mapping} description={bs.imports.mappingHint}>
            <CardBody className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {fields.map((field) => {
                const value = mapping[field.key];
                const isRequired = field.key === 'name';
                return (
                  <Field
                    key={field.key}
                    label={`${field.label}${isRequired ? ' *' : ''}`}
                    htmlFor={`map-${field.key}`}
                    hint={field.hint}
                  >
                    <Select
                      id={`map-${field.key}`}
                      value={value === undefined ? '' : String(value)}
                      onChange={(event) => setField(field.key, event.target.value)}
                    >
                      <option value="">{bs.imports.ignore}</option>
                      {preview.headers.map((header, i) => (
                        <option key={i} value={i}>
                          {header || `kolona ${i + 1}`}
                          {usedColumns.has(i) && value !== i ? ' (već korištena)' : ''}
                        </option>
                      ))}
                    </Select>
                  </Field>
                );
              })}
            </CardBody>

            <CardBody className="flex flex-col gap-3 border-t border-ink-100">
              <Checkbox
                id="createMissing"
                checked={createMissing}
                onChange={(event) => setCreateMissing(event.target.checked)}
                label="Kreiraj nove proizvode za artikle bez poklapanja"
              />
              <p className="-mt-2 ml-6 text-xs text-ink-500">
                {catalogueIsEmpty
                  ? 'Katalog je prazan, pa je ovo uključeno — prvi uvoz gradi vaš katalog proizvoda.'
                  : 'Isključeno je preporučeno: nepoznati artikli idu u red za pregled, gdje odlučujete sami.'}
              </p>

              <Checkbox
                id="saveTemplate"
                checked={saveTemplate}
                onChange={(event) => setSaveTemplate(event.target.checked)}
                label="Zapamti raspored kolona za ovog dobavljača"
              />

              {aiAvailable ? (
                <Checkbox
                  id="useAi"
                  checked={useAi}
                  onChange={(event) => setUseAi(event.target.checked)}
                  label="Koristi AI pomoć za nesigurna poklapanja (prijedlozi, nikad automatski)"
                />
              ) : null}

              <Field label={`${bs.imports.title} — vrijedi od (${bs.common.optional})`} htmlFor="validFrom">
                <Input
                  id="validFrom"
                  type="date"
                  value={validFrom}
                  onChange={(event) => setValidFrom(event.target.value)}
                  className="max-w-50"
                />
              </Field>

              <p className="text-xs text-ink-500">{requiredHint}</p>

              <div className="flex gap-2">
                <Button type="submit" disabled={busy}>
                  {busy ? 'Uvoz u toku…' : bs.imports.startImport}
                </Button>
                <Button type="button" variant="secondary" onClick={() => setStep('upload')} disabled={busy}>
                  {bs.common.back}
                </Button>
              </div>
              {busy ? (
                <p role="status" className="text-sm text-ink-500">
                  Obrađujem redove, normalizujem cijene i tražim poklapanja. Ne zatvarajte stranicu.
                </p>
              ) : null}
            </CardBody>
          </Card>
        </form>
      </div>
    );
  }

  /* ── step 1: upload ────────────────────────────────────────────────────── */
  return (
    <form onSubmit={handleUpload}>
      <Card title={bs.imports.upload}>
        <CardBody className="flex flex-col gap-4">
          {error ? <Alert tone="bad">{error}</Alert> : null}

          <Field label={bs.imports.supplier} htmlFor="supplier">
            <Select id="supplier" value={supplierId} onChange={(event) => setSupplierId(event.target.value)} required>
              {suppliers.map((supplier) => (
                <option key={supplier.id} value={supplier.id}>
                  {supplier.name}
                </option>
              ))}
            </Select>
          </Field>

          <Field label={bs.imports.file} htmlFor="file" hint={bs.imports.fileHint}>
            <Input
              id="file"
              type="file"
              accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              required
            />
          </Field>

          <Alert tone="info">{bs.imports.rightsWarning}</Alert>

          <div>
            <Button type="submit" disabled={busy}>
              {busy ? 'Čitam datoteku…' : bs.common.next}
            </Button>
          </div>
        </CardBody>
      </Card>
    </form>
  );
}

function Metric({
  label,
  value,
  tone = 'neutral',
}: {
  label: string;
  value: number;
  tone?: 'good' | 'warn' | 'bad' | 'neutral';
}) {
  return (
    <div className="rounded border border-ink-200 px-3 py-2">
      <p className="text-xs text-ink-500">{label}</p>
      <p className="mt-0.5 text-xl font-semibold">
        <Badge tone={tone}>{value}</Badge>
      </p>
    </div>
  );
}
