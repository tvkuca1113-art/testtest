/**
 * Rejected + duplicate rows of one import, as CSV, so the user can fix the
 * source file and re-upload just those rows.
 */
import { NextResponse } from 'next/server';
import { csvFilename, toCsv } from '@/lib/csv';
import { getOrgContext } from '@/server/auth';

export const runtime = 'nodejs';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const context = await getOrgContext();
  if (!context) return NextResponse.json({ error: 'Niste prijavljeni.' }, { status: 401 });
  const { supabase, org } = context;
  const { id } = await params;

  const { data: importRecord } = await supabase
    .from('imports')
    .select('id, original_filename, source_headers')
    .eq('id', id)
    .eq('org_id', org.id)
    .maybeSingle();
  if (!importRecord) return NextResponse.json({ error: 'Uvoz nije pronađen.' }, { status: 404 });

  const { data: rows } = await supabase
    .from('import_rows')
    .select('row_number, outcome, issues, raw_values')
    .eq('import_id', importRecord.id)
    .in('outcome', ['rejected', 'duplicate'])
    .order('row_number');

  const sourceHeaders = Array.isArray(importRecord.source_headers)
    ? (importRecord.source_headers as unknown[]).map(String)
    : [];

  const headers = ['Red u datoteci', 'Ishod', 'Razlog', ...sourceHeaders];

  const body = (rows ?? []).map((row) => {
    const issues = Array.isArray(row.issues) ? row.issues : [];
    const reason = issues
      .map((issue) =>
        typeof issue === 'object' && issue !== null && 'message' in issue
          ? String((issue as { message: unknown }).message)
          : String(issue),
      )
      .join(' ');
    const values = Array.isArray(row.raw_values) ? row.raw_values : [];
    return [
      row.row_number,
      row.outcome === 'duplicate' ? 'duplikat' : 'odbijen',
      reason,
      ...sourceHeaders.map((_, i) => {
        const value = values[i];
        return value === null || value === undefined ? '' : String(value);
      }),
    ];
  });

  const csv = toCsv(headers, body);

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${csvFilename(`odbijeni-${importRecord.original_filename}`, new Date().toISOString().slice(0, 10))}"`,
      'Cache-Control': 'no-store',
    },
  });
}
