/**
 * Step 2 of the import: the user has confirmed the column mapping, so parse the
 * (re-sent) file again and run the full pipeline.
 */
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { STANDARD_FIELDS, validateMappingCompleteness, type StandardField } from '@/lib/import/fields';
import { FileValidationError, MAX_FILE_BYTES, MAX_ROWS, parseSpreadsheet } from '@/lib/import/parse';
import type { ColumnMapping } from '@/lib/import/rows';
import { sanitizeFilename } from '@/lib/normalize';
import { getOrgContext } from '@/server/auth';
import { recordAudit } from '@/server/audit';
import { runImport } from '@/server/import-pipeline';
import type { Json } from '@/lib/database.types';

export const runtime = 'nodejs';
// A 20 000-row import with matching against a 20 000-product catalogue is the
// worst case this endpoint has to survive inside one request.
export const maxDuration = 300;

/** The mapping arrives as JSON: { "name": 1, "net_price": 4, ... } */
const mappingSchema = z
  .record(z.enum(STANDARD_FIELDS), z.number().int().min(0).max(1000))
  .refine((value) => Object.keys(value).length > 0, 'Mapiranje je prazno.');

const bodySchema = z.object({
  importId: z.string().uuid('Neispravan uvoz.'),
  mapping: z.string().transform((raw, ctx) => {
    try {
      return JSON.parse(raw) as unknown;
    } catch {
      ctx.addIssue({ code: 'custom', message: 'Mapiranje nije ispravan JSON.' });
      return z.NEVER;
    }
  }),
  createMissingProducts: z.enum(['true', 'false']).default('false'),
  useAi: z.enum(['true', 'false']).default('false'),
  saveTemplate: z.enum(['true', 'false']).default('true'),
  validFrom: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Datum mora biti u obliku GGGG-MM-DD.')
    .optional()
    .or(z.literal('')),
});

export async function POST(request: Request) {
  const context = await getOrgContext();
  if (!context) {
    return NextResponse.json({ error: 'Niste prijavljeni ili nemate organizaciju.' }, { status: 401 });
  }
  const { supabase, org, user, plan } = context;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: 'Zahtjev nije ispravan.' }, { status: 400 });
  }

  const parsedBody = bodySchema.safeParse({
    importId: formData.get('importId'),
    mapping: formData.get('mapping'),
    createMissingProducts: formData.get('createMissingProducts') ?? 'false',
    useAi: formData.get('useAi') ?? 'false',
    saveTemplate: formData.get('saveTemplate') ?? 'true',
    validFrom: formData.get('validFrom') ?? '',
  });
  if (!parsedBody.success) {
    return NextResponse.json({ error: parsedBody.error.issues[0]?.message }, { status: 400 });
  }

  const parsedMapping = mappingSchema.safeParse(parsedBody.data.mapping);
  if (!parsedMapping.success) {
    return NextResponse.json({ error: parsedMapping.error.issues[0]?.message }, { status: 400 });
  }
  const mapping = parsedMapping.data as ColumnMapping;

  const mappingErrors = validateMappingCompleteness(mapping);
  if (mappingErrors.length > 0) {
    return NextResponse.json({ error: mappingErrors.join(' ') }, { status: 400 });
  }

  const file = formData.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Datoteka nije priložena.' }, { status: 400 });
  }
  if (file.size > MAX_FILE_BYTES) {
    return NextResponse.json({ error: 'Datoteka je prevelika.' }, { status: 413 });
  }

  /* ── the import must be ours and still awaiting processing ─────────────── */
  const { data: importRecord, error: importError } = await supabase
    .from('imports')
    .select('*')
    .eq('id', parsedBody.data.importId)
    .eq('org_id', org.id)
    .maybeSingle();
  if (importError) {
    return NextResponse.json({ error: 'Greška pri čitanju uvoza.' }, { status: 500 });
  }
  if (!importRecord) {
    return NextResponse.json({ error: 'Uvoz nije pronađen.' }, { status: 404 });
  }
  if (importRecord.status !== 'mapping' && importRecord.status !== 'uploaded') {
    return NextResponse.json(
      { error: 'Ovaj uvoz je već obrađen. Učitajte datoteku ponovo ako želite novi uvoz.' },
      { status: 409 },
    );
  }

  const { data: supplier, error: supplierError } = await supabase
    .from('suppliers')
    .select('*')
    .eq('id', importRecord.supplier_id)
    .eq('org_id', org.id)
    .maybeSingle();
  if (supplierError || !supplier) {
    return NextResponse.json({ error: 'Dobavljač nije pronađen.' }, { status: 404 });
  }

  /* ── re-parse the file ─────────────────────────────────────────────────── */
  const bytes = new Uint8Array(await file.arrayBuffer());
  let sheet;
  try {
    sheet = await parseSpreadsheet(bytes, sanitizeFilename(file.name), { maxRows: MAX_ROWS });
  } catch (error) {
    if (error instanceof FileValidationError) {
      return NextResponse.json({ error: error.message, code: error.code }, { status: 422 });
    }
    return NextResponse.json({ error: 'Datoteku nije moguće pročitati.' }, { status: 422 });
  }

  // Guard against the mapping being applied to a different file than the one it
  // was built from — the column indexes would silently point at wrong data.
  const originalHeaders = Array.isArray(importRecord.source_headers)
    ? (importRecord.source_headers as unknown[]).map(String)
    : [];
  const headersMatch =
    originalHeaders.length === sheet.headers.length &&
    originalHeaders.every((header, i) => header === sheet.headers[i]);
  if (!headersMatch) {
    return NextResponse.json(
      { error: 'Zaglavlje datoteke se razlikuje od datoteke koju ste pregledali. Krenite ispočetka.' },
      { status: 409 },
    );
  }

  const maxIndex = sheet.headers.length - 1;
  for (const [field, columnIndex] of Object.entries(mapping)) {
    if (typeof columnIndex === 'number' && columnIndex > maxIndex) {
      return NextResponse.json(
        { error: `Polje "${field}" pokazuje na kolonu koja ne postoji u datoteci.` },
        { status: 400 },
      );
    }
  }

  /* ── run ───────────────────────────────────────────────────────────────── */
  await supabase.from('imports').update({ status: 'processing' }).eq('id', importRecord.id).eq('org_id', org.id);

  const useAi =
    parsedBody.data.useAi === 'true' && org.ai_matching_enabled && plan.features.aiMatching;

  try {
    const summary = await runImport(context, {
      importId: importRecord.id,
      supplier,
      sheet,
      mapping,
      options: {
        createMissingProducts: parsedBody.data.createMissingProducts === 'true',
        useAi,
        validFrom: parsedBody.data.validFrom ? parsedBody.data.validFrom : null,
      },
    });

    if (parsedBody.data.saveTemplate === 'true') {
      const { error: templateError } = await supabase.from('column_mappings').upsert(
        {
          org_id: org.id,
          supplier_id: supplier.id,
          source_headers: sheet.headers as unknown as Json,
          mapping: mapping as unknown as Json,
        },
        { onConflict: 'supplier_id' },
      );
      if (templateError) {
        console.error('[uvoz/obrada] raspored kolona nije sačuvan', templateError.message);
      }
    }

    return NextResponse.json({ summary });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Nepoznata greška';
    console.error('[uvoz/obrada] uvoz nije uspio', message);

    await supabase
      .from('imports')
      .update({ status: 'failed', error_message: message.slice(0, 500) })
      .eq('id', importRecord.id)
      .eq('org_id', org.id);

    await recordAudit(supabase, {
      orgId: org.id,
      actorId: user.id,
      action: 'import.failed',
      entityType: 'import',
      entityId: importRecord.id,
      metadata: { supplier_id: supplier.id },
    });

    return NextResponse.json({ error: `Uvoz nije uspio: ${message}` }, { status: 500 });
  }
}

export type { StandardField };
