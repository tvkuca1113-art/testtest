/**
 * Step 1 of the import: parse the uploaded file, return a preview and a
 * suggested column mapping. Creates the `imports` record in status `mapping`.
 *
 * A Route Handler rather than a Server Action because Server Actions cap the
 * request body at 1 MB by default, and price lists are bigger than that.
 */
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { suggestMapping, type StandardField } from '@/lib/import/fields';
import {
  FileValidationError,
  MAX_FILE_BYTES,
  MAX_ROWS,
  PREVIEW_ROWS,
  parseSpreadsheet,
} from '@/lib/import/parse';
import { sanitizeFilename } from '@/lib/normalize';
import { checkLimit } from '@/lib/plans';
import { getOrgContext } from '@/server/auth';
import { recordAnalytics, recordAudit } from '@/server/audit';
import type { Json } from '@/lib/database.types';

export const runtime = 'nodejs';
// Parsing a 20 000-row workbook can take a few seconds.
export const maxDuration = 60;

const bodySchema = z.object({
  supplierId: z.string().uuid('Neispravan dobavljač.'),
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

  const parsedBody = bodySchema.safeParse({ supplierId: formData.get('supplierId') });
  if (!parsedBody.success) {
    return NextResponse.json({ error: parsedBody.error.issues[0]?.message }, { status: 400 });
  }

  const file = formData.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Datoteka nije priložena.' }, { status: 400 });
  }
  if (file.size > MAX_FILE_BYTES) {
    return NextResponse.json(
      { error: `Datoteka je veća od ${(MAX_FILE_BYTES / 1024 / 1024).toFixed(0)} MB.` },
      { status: 413 },
    );
  }

  // The supplier must belong to the caller's organisation. RLS would filter it
  // out anyway; checking here gives a precise error instead of a null.
  const { data: supplier, error: supplierError } = await supabase
    .from('suppliers')
    .select('*')
    .eq('id', parsedBody.data.supplierId)
    .eq('org_id', org.id)
    .maybeSingle();
  if (supplierError) {
    return NextResponse.json({ error: 'Greška pri čitanju dobavljača.' }, { status: 500 });
  }
  if (!supplier) {
    return NextResponse.json({ error: 'Dobavljač nije pronađen.' }, { status: 404 });
  }

  /* ── monthly import quota ──────────────────────────────────────────────── */
  const { data: usage, error: usageError } = await supabase.rpc('org_usage', { target_org: org.id });
  if (usageError) {
    return NextResponse.json({ error: 'Greška pri provjeri ograničenja paketa.' }, { status: 500 });
  }
  const snapshot = usage?.[0] ?? { suppliers: 0, master_products: 0, imports_this_month: 0, members: 0 };
  const limit = checkLimit(
    plan,
    {
      suppliers: snapshot.suppliers,
      masterProducts: snapshot.master_products,
      importsThisMonth: snapshot.imports_this_month,
      members: snapshot.members,
    },
    'imports_per_month',
  );
  if (!limit.allowed) {
    return NextResponse.json({ error: limit.message }, { status: 402 });
  }

  /* ── parse ─────────────────────────────────────────────────────────────── */
  const bytes = new Uint8Array(await file.arrayBuffer());
  const filename = sanitizeFilename(file.name);

  let sheet;
  try {
    sheet = await parseSpreadsheet(bytes, filename, { maxRows: MAX_ROWS });
  } catch (error) {
    if (error instanceof FileValidationError) {
      return NextResponse.json({ error: error.message, code: error.code }, { status: 422 });
    }
    console.error('[uvoz/pregled] parsiranje nije uspjelo', error);
    return NextResponse.json({ error: 'Datoteku nije moguće pročitati.' }, { status: 422 });
  }

  /* ── suggest a mapping, preferring the supplier's saved template ───────── */
  const suggestions = suggestMapping(sheet.headers);
  const autoMapping: Partial<Record<StandardField, number>> = {};
  for (const suggestion of suggestions) {
    if (suggestion.field) autoMapping[suggestion.field] = suggestion.columnIndex;
  }

  const { data: savedTemplate } = await supabase
    .from('column_mappings')
    .select('mapping, source_headers')
    .eq('supplier_id', supplier.id)
    .maybeSingle();

  let mapping = autoMapping;
  let reusedTemplate = false;
  let headersChanged = false;
  if (savedTemplate) {
    const savedHeaders = Array.isArray(savedTemplate.source_headers)
      ? (savedTemplate.source_headers as unknown[]).map(String)
      : [];
    headersChanged =
      savedHeaders.length !== sheet.headers.length ||
      savedHeaders.some((header, i) => header !== sheet.headers[i]);
    // Only reuse the saved template when the header row still lines up —
    // otherwise the stored column indexes point at the wrong data.
    if (!headersChanged && savedTemplate.mapping && typeof savedTemplate.mapping === 'object') {
      mapping = savedTemplate.mapping as Partial<Record<StandardField, number>>;
      reusedTemplate = true;
    }
  }

  /* ── warn about re-uploading a byte-identical file ─────────────────────── */
  const fileHash = await sha256Hex(bytes);
  const { data: identical } = await supabase
    .from('imports')
    .select('id, created_at')
    .eq('supplier_id', supplier.id)
    .eq('file_hash', fileHash)
    .in('status', ['completed', 'partially_failed'])
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  /* ── create the import record ──────────────────────────────────────────── */
  const preview = sheet.rows.slice(0, PREVIEW_ROWS).map((row) =>
    row.map((cell) => (cell instanceof Date ? cell.toISOString() : cell)),
  );

  const { data: created, error: insertError } = await supabase
    .from('imports')
    .insert({
      org_id: org.id,
      supplier_id: supplier.id,
      uploaded_by: user.id,
      original_filename: filename,
      file_format: sheet.format,
      file_size_bytes: file.size,
      file_hash: fileHash,
      sheet_name: sheet.sheetName,
      delimiter: sheet.delimiter,
      encoding: sheet.encoding,
      status: 'mapping',
      source_headers: sheet.headers as unknown as Json,
      preview_rows: preview as unknown as Json,
      column_mapping: mapping as unknown as Json,
      total_rows: sheet.rows.length,
      truncated: sheet.truncated,
    })
    .select('id')
    .single();

  if (insertError || !created) {
    console.error('[uvoz/pregled] zapis uvoza nije kreiran', insertError);
    return NextResponse.json({ error: 'Uvoz nije moguće pokrenuti.' }, { status: 500 });
  }

  await recordAudit(supabase, {
    orgId: org.id,
    actorId: user.id,
    action: 'import.started',
    entityType: 'import',
    entityId: created.id,
    metadata: { supplier_id: supplier.id, rows: sheet.rows.length, format: sheet.format },
  });
  await recordAnalytics(supabase, 'file_uploaded', { orgId: org.id, userId: user.id });

  return NextResponse.json({
    importId: created.id,
    headers: sheet.headers,
    previewRows: preview,
    totalRows: sheet.rows.length,
    totalRowsInFile: sheet.totalRowsInFile,
    truncated: sheet.truncated,
    format: sheet.format,
    delimiter: sheet.delimiter,
    encoding: sheet.encoding,
    mapping,
    suggestions,
    reusedTemplate,
    headersChanged,
    duplicateOf: identical ? { id: identical.id, createdAt: identical.created_at } : null,
  });
}

/** SHA-256 of the uploaded bytes, used only to warn about duplicate uploads. */
async function sha256Hex(bytes: Uint8Array): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', bytes as unknown as ArrayBuffer);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}
