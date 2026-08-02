import type { Metadata } from 'next';
import Link from 'next/link';
import { requireOrg } from '@/server/auth';
import { ImportWizard } from '@/components/import-wizard';
import { ImportHistory } from '@/components/import-history';
import { Alert, PageHeader } from '@/components/ui';
import { FIELD_DEFS } from '@/lib/import/fields';
import { MAX_FILE_BYTES, MAX_ROWS } from '@/lib/import/parse';
import { remainingImports } from '@/lib/plans';
import { bs } from '@/i18n';

export const metadata: Metadata = { title: bs.imports.title };
export const dynamic = 'force-dynamic';

export default async function ImportsPage() {
  const context = await requireOrg();
  const { supabase, org, plan, isOwner } = context;

  const { data: suppliers } = await supabase
    .from('suppliers')
    .select('id, name')
    .eq('org_id', org.id)
    .eq('is_active', true)
    .order('name');

  const { count: productCount } = await supabase
    .from('master_products')
    .select('id', { count: 'exact', head: true })
    .eq('org_id', org.id);

  const { data: usage } = await supabase.rpc('org_usage', { target_org: org.id });
  const left = remainingImports(plan, usage?.[0]?.imports_this_month ?? 0);

  const { data: imports } = await supabase
    .from('imports')
    .select('*')
    .eq('org_id', org.id)
    .order('created_at', { ascending: false })
    .limit(50);

  const supplierName = new Map((suppliers ?? []).map((s) => [s.id, s.name]));
  const { data: allSuppliers } = await supabase.from('suppliers').select('id, name').eq('org_id', org.id);
  for (const s of allSuppliers ?? []) supplierName.set(s.id, s.name);

  return (
    <>
      <PageHeader
        title={bs.imports.title}
        description={`Preostalo uvoza ovaj mjesec: ${left} od ${plan.maxImportsPerMonth}. Najveća datoteka ${(MAX_FILE_BYTES / 1024 / 1024).toFixed(0)} MB, do ${MAX_ROWS.toLocaleString('bs-BA')} redova.`}
      />

      {left === 0 ? (
        <Alert tone="warn" className="mb-4">
          Iskoristili ste sve uvoze za ovaj mjesec u paketu &quot;{plan.name}&quot;.{' '}
          <Link href="/postavke" className="underline">
            Pogledajte pakete
          </Link>
          .
        </Alert>
      ) : (
        <ImportWizard
          suppliers={suppliers ?? []}
          fields={FIELD_DEFS.map((field) => ({ key: field.key, label: field.label, hint: field.hint }))}
          requiredHint='Polja označena zvjezdicom su obavezna. Cijena mora biti mapirana kao neto ili bruto.'
          catalogueIsEmpty={(productCount ?? 0) === 0}
          aiAvailable={org.ai_matching_enabled && plan.features.aiMatching}
        />
      )}

      <div className="mt-6">
        <ImportHistory
          imports={(imports ?? []).map((row) => ({
            id: row.id,
            supplierName: supplierName.get(row.supplier_id) ?? 'nepoznat',
            filename: row.original_filename,
            status: row.status,
            createdAt: row.created_at,
            totalRows: row.total_rows,
            importedRows: row.imported_rows,
            rejectedRows: row.rejected_rows,
            duplicateRows: row.duplicate_rows,
            reviewRows: row.review_rows,
            errorMessage: row.error_message,
          }))}
          canDelete={isOwner}
        />
      </div>
    </>
  );
}
