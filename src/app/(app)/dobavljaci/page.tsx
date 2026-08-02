import type { Metadata } from 'next';
import { requireOrg } from '@/server/auth';
import { SupplierList } from '@/components/supplier-list';
import { Alert, PageHeader } from '@/components/ui';
import { bs } from '@/i18n';
import { allUnitCodes } from '@/lib/units';

export const metadata: Metadata = { title: bs.suppliers.title };
export const dynamic = 'force-dynamic';

export default async function SuppliersPage() {
  const { supabase, org, isOwner, plan } = await requireOrg();

  const { data: suppliers, error } = await supabase
    .from('suppliers')
    .select('*')
    .eq('org_id', org.id)
    .order('name', { ascending: true });

  if (error) {
    return (
      <>
        <PageHeader title={bs.suppliers.title} />
        <Alert tone="bad">{bs.errors.database}</Alert>
      </>
    );
  }

  // Counts shown next to each supplier, fetched in one round-trip each.
  const { data: productCounts } = await supabase
    .from('supplier_products')
    .select('supplier_id')
    .eq('org_id', org.id);
  const countBySupplier = new Map<string, number>();
  for (const row of productCounts ?? []) {
    countBySupplier.set(row.supplier_id, (countBySupplier.get(row.supplier_id) ?? 0) + 1);
  }

  const { data: lastImports } = await supabase
    .from('imports')
    .select('supplier_id, created_at')
    .eq('org_id', org.id)
    .in('status', ['completed', 'partially_failed'])
    .order('created_at', { ascending: false });
  const lastImportBySupplier = new Map<string, string>();
  for (const row of lastImports ?? []) {
    if (!lastImportBySupplier.has(row.supplier_id)) lastImportBySupplier.set(row.supplier_id, row.created_at);
  }

  const list = (suppliers ?? []).map((supplier) => ({
    supplier,
    productCount: countBySupplier.get(supplier.id) ?? 0,
    lastImportAt: lastImportBySupplier.get(supplier.id) ?? null,
  }));

  const activeCount = list.filter((entry) => entry.supplier.is_active).length;

  return (
    <>
      <PageHeader
        title={bs.suppliers.title}
        description={`${activeCount} od ${plan.maxSuppliers} dozvoljenih u paketu "${plan.name}".`}
      />
      {!isOwner ? (
        <Alert tone="info" className="mb-4">
          {bs.suppliers.onlyOwner}
        </Alert>
      ) : null}
      <SupplierList
        entries={list}
        canManage={isOwner}
        unitCodes={allUnitCodes()}
        baseCurrency={org.base_currency}
        atLimit={activeCount >= plan.maxSuppliers}
      />
    </>
  );
}
