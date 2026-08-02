import type { Metadata } from 'next';
import { requireOrg } from '@/server/auth';
import { ReviewQueue, type ReviewItem } from '@/components/review-queue';
import { Alert, Card, EmptyState, PageHeader } from '@/components/ui';
import { bs } from '@/i18n';
import type { Json } from '@/lib/database.types';

export const metadata: Metadata = { title: bs.matching.title };
export const dynamic = 'force-dynamic';

interface ReasonLike {
  code?: string;
  label?: string;
  detail?: string;
}

function parseReasons(raw: Json): { code: string; label: string; detail?: string }[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((entry): entry is Record<string, Json> => typeof entry === 'object' && entry !== null && !Array.isArray(entry))
    .map((entry) => {
      const value = entry as ReasonLike;
      return {
        code: String(value.code ?? ''),
        label: String(value.label ?? ''),
        ...(value.detail ? { detail: String(value.detail) } : {}),
      };
    });
}

function parseAlternatives(raw: Json): { masterProductId: string; confidence: number }[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((entry): entry is Record<string, Json> => typeof entry === 'object' && entry !== null && !Array.isArray(entry))
    .map((entry) => ({
      masterProductId: String(entry.masterProductId ?? ''),
      confidence: Number(entry.confidence ?? 0),
    }))
    .filter((alt) => alt.masterProductId !== '');
}

export default async function MatchingPage() {
  const { supabase, org, plan } = await requireOrg();

  const { data: pending, error } = await supabase
    .from('supplier_products')
    .select('*')
    .eq('org_id', org.id)
    .in('match_status', ['needs_review', 'unmatched'])
    .order('match_confidence', { ascending: false, nullsFirst: false })
    .limit(100);

  if (error) {
    return (
      <>
        <PageHeader title={bs.matching.title} />
        <Alert tone="bad">{bs.errors.database}</Alert>
      </>
    );
  }

  const items = pending ?? [];

  const { data: suppliers } = await supabase.from('suppliers').select('id, name').eq('org_id', org.id);
  const supplierName = new Map((suppliers ?? []).map((s) => [s.id, s.name]));

  // Everything a reviewer might link to: the suggestion, the alternatives, and
  // a searchable list of the catalogue.
  const candidateIds = new Set<string>();
  for (const item of items) {
    if (item.master_product_id) candidateIds.add(item.master_product_id);
    for (const alt of parseAlternatives(item.match_alternatives)) candidateIds.add(alt.masterProductId);
  }

  const { data: allProducts } = await supabase
    .from('master_products')
    .select('id, name, internal_sku, brand, base_unit, category')
    .eq('org_id', org.id)
    .eq('is_active', true)
    .order('name')
    .limit(2000);

  const productById = new Map((allProducts ?? []).map((p) => [p.id, p]));

  const reviewItems: ReviewItem[] = items.map((item) => {
    const suggestion = item.master_product_id ? productById.get(item.master_product_id) : undefined;
    return {
      id: item.id,
      supplierName: supplierName.get(item.supplier_id) ?? 'nepoznat dobavljač',
      supplierSku: item.supplier_sku,
      originalName: item.original_name,
      normalizedName: item.normalized_name,
      brand: item.brand,
      sourceUnit: item.source_unit,
      packQty: item.pack_qty,
      matchStatus: item.match_status,
      matchMethod: item.match_method,
      confidence: item.match_confidence === null ? null : Number(item.match_confidence),
      reasons: parseReasons(item.match_reasons),
      conflicts: parseReasons(item.match_conflicts),
      suggestion: suggestion
        ? {
            id: suggestion.id,
            name: suggestion.name,
            internalSku: suggestion.internal_sku,
            baseUnit: suggestion.base_unit,
            brand: suggestion.brand,
          }
        : null,
      alternatives: parseAlternatives(item.match_alternatives)
        .map((alt) => {
          const product = productById.get(alt.masterProductId);
          return product
            ? {
                id: product.id,
                name: product.name,
                internalSku: product.internal_sku,
                baseUnit: product.base_unit,
                brand: product.brand,
                confidence: alt.confidence,
              }
            : null;
        })
        .filter((alt): alt is NonNullable<typeof alt> => alt !== null),
    };
  });

  return (
    <>
      <PageHeader
        title={bs.matching.title}
        description={bs.matching.subtitle}
        actions={
          <span className="text-sm text-ink-500">
            {reviewItems.length} {reviewItems.length === 1 ? 'stavka' : 'stavki'}
          </span>
        }
      />

      <Alert tone="info" className="mb-4">
        {bs.matching.aiNotice}
      </Alert>

      {reviewItems.length === 0 ? (
        <Card>
          <EmptyState title={bs.matching.emptyQueue} description="Novi uvoz može donijeti nove stavke za pregled." />
        </Card>
      ) : (
        <ReviewQueue
          items={reviewItems}
          products={(allProducts ?? []).map((p) => ({
            id: p.id,
            name: p.name,
            internalSku: p.internal_sku,
            baseUnit: p.base_unit,
            brand: p.brand,
          }))}
          aiEnabled={org.ai_matching_enabled && plan.features.aiMatching}
        />
      )}
    </>
  );
}
