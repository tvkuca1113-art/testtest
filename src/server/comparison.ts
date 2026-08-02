/**
 * Comparison-screen data assembly.
 *
 * Loads the comparison view plus every current offer, then runs the
 * deterministic margin/recommendation maths. Components receive finished
 * strings and Decimals — never raw arithmetic.
 */
import 'server-only';
import { calculateMargin, recommendedMinSalePrice } from '@/lib/cost';
import { dec, Decimal, percentChange } from '@/lib/money';
import type { CurrentOfferView, Json, ProductComparisonView } from '@/lib/database.types';
import type { OrgContext } from './auth';

export interface OfferCell {
  supplierId: string;
  supplierName: string;
  supplierProductId: string;
  supplierSku: string | null;
  supplierProductName: string;
  effectiveUnitCost: Decimal;
  currency: string;
  stockQty: string | null;
  importedAt: string;
  matchStatus: string;
  matchConfidence: string | null;
  /** The recorded step-by-step derivation of `effectiveUnitCost`. */
  breakdown: { key: string; label: string; expression: string; value: string }[];
  isCheapest: boolean;
  /** How much more than the cheapest offer, per base unit. */
  deltaVsCheapest: Decimal;
}

export interface ComparisonRow {
  masterProductId: string;
  productName: string;
  internalSku: string | null;
  brand: string | null;
  category: string | null;
  baseUnit: string;
  salePrice: string | null;
  salePriceIncludesVat: boolean;
  vatRate: string;
  targetMarginPct: string;
  cheapestSupplierName: string | null;
  cheapestUnitCost: Decimal | null;
  /** Saving available versus the most expensive current offer. */
  spread: Decimal | null;
  currentMarginPct: Decimal | null;
  marginShortfall: Decimal | null;
  recommendedMinSalePrice: Decimal | null;
  offers: OfferCell[];
  /** Offers pointing at this product that a human has not reviewed. */
  unreviewedOffers: number;
  lastUpdatedAt: string | null;
}

export interface ComparisonFilters {
  search?: string;
  category?: string;
  supplierId?: string;
  belowMarginOnly?: boolean;
  withoutSupplierOnly?: boolean;
  page?: number;
  pageSize?: number;
  sort?: 'name' | 'cost' | 'margin' | 'saving';
}

export interface ComparisonResult {
  rows: ComparisonRow[];
  total: number;
  page: number;
  pageSize: number;
  categories: string[];
  suppliers: { id: string; name: string }[];
  baseCurrency: string;
}

function parseBreakdown(raw: Json): OfferCell['breakdown'] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((entry): entry is Record<string, Json> => typeof entry === 'object' && entry !== null && !Array.isArray(entry))
    .map((entry) => ({
      key: String(entry.key ?? ''),
      label: String(entry.label ?? ''),
      expression: String(entry.expression ?? ''),
      value: String(entry.value ?? ''),
    }));
}

export const DEFAULT_PAGE_SIZE = 50;

export async function loadComparison(
  context: OrgContext,
  filters: ComparisonFilters = {},
): Promise<ComparisonResult> {
  const { supabase, org } = context;
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.min(200, Math.max(10, filters.pageSize ?? DEFAULT_PAGE_SIZE));

  /* ── filter option lists ───────────────────────────────────────────────── */
  const { data: categoryRows } = await supabase
    .from('master_products')
    .select('category')
    .eq('org_id', org.id)
    .eq('is_active', true)
    .not('category', 'is', null);
  const categories = [...new Set((categoryRows ?? []).map((r) => r.category).filter((c): c is string => !!c))].sort(
    (a, b) => a.localeCompare(b, 'bs'),
  );

  const { data: supplierRows } = await supabase
    .from('suppliers')
    .select('id, name')
    .eq('org_id', org.id)
    .order('name');
  const suppliers = supplierRows ?? [];

  /* ── the comparison view, filtered and paged in the database ───────────── */
  let query = supabase
    .from('v_product_comparison')
    .select('*', { count: 'exact' })
    .eq('org_id', org.id)
    .eq('is_active', true);

  if (filters.search) {
    // Escape PostgREST's `or` delimiters so a search term cannot alter the filter.
    const safe = filters.search.replace(/[(),*]/g, ' ').trim();
    if (safe) {
      query = query.or(
        `product_name.ilike.%${safe}%,internal_sku.ilike.%${safe}%,brand.ilike.%${safe}%,ean.ilike.%${safe}%`,
      );
    }
  }
  if (filters.category) query = query.eq('category', filters.category);
  if (filters.withoutSupplierOnly) query = query.eq('offer_count', 0);
  if (filters.supplierId) query = query.eq('cheapest_supplier_id', filters.supplierId);

  // Sorting happens in SQL for the columns the view already materialises.
  if (filters.sort === 'cost') query = query.order('cheapest_unit_cost', { ascending: true, nullsFirst: false });
  else query = query.order('product_name', { ascending: true });

  const from = (page - 1) * pageSize;
  const { data: comparisonRows, count, error } = await query.range(from, from + pageSize - 1);
  if (error) throw new Error(`Ne mogu učitati poređenje: ${error.message}`);

  const rows = (comparisonRows ?? []) as ProductComparisonView[];
  const productIds = rows.map((row) => row.master_product_id);

  /* ── every current offer for the products on this page ─────────────────── */
  let offers: CurrentOfferView[] = [];
  if (productIds.length > 0) {
    const { data: offerRows, error: offerError } = await supabase
      .from('v_current_offers')
      .select('*')
      .eq('org_id', org.id)
      .in('master_product_id', productIds);
    if (offerError) throw new Error(`Ne mogu učitati ponude: ${offerError.message}`);
    offers = (offerRows ?? []) as CurrentOfferView[];
  }

  const offersByProduct = new Map<string, CurrentOfferView[]>();
  for (const offer of offers) {
    if (!offer.master_product_id) continue;
    const list = offersByProduct.get(offer.master_product_id) ?? [];
    list.push(offer);
    offersByProduct.set(offer.master_product_id, list);
  }

  const assembled: ComparisonRow[] = rows.map((row) => {
    const raw = (offersByProduct.get(row.master_product_id) ?? []).filter(
      (offer) => !filters.supplierId || offer.supplier_id === filters.supplierId,
    );

    // Only reviewed matches may set the cheapest price; unreviewed ones are
    // shown but flagged, never used as the reference.
    const trusted = raw.filter((o) => o.match_status === 'auto_matched' || o.match_status === 'confirmed');
    const cheapest = trusted.reduce<CurrentOfferView | null>(
      (best, offer) =>
        best === null || dec(offer.effective_unit_cost).lessThan(dec(best.effective_unit_cost)) ? offer : best,
      null,
    );
    const highest = trusted.reduce<CurrentOfferView | null>(
      (worst, offer) =>
        worst === null || dec(offer.effective_unit_cost).greaterThan(dec(worst.effective_unit_cost)) ? offer : worst,
      null,
    );

    const cheapestCost = cheapest ? dec(cheapest.effective_unit_cost) : null;

    const offerCells: OfferCell[] = raw
      .map((offer) => ({
        supplierId: offer.supplier_id,
        supplierName: offer.supplier_name,
        supplierProductId: offer.supplier_product_id,
        supplierSku: offer.supplier_sku,
        supplierProductName: offer.supplier_product_name,
        effectiveUnitCost: dec(offer.effective_unit_cost),
        currency: offer.currency,
        stockQty: offer.stock_qty,
        importedAt: offer.imported_at,
        matchStatus: offer.match_status,
        matchConfidence: offer.match_confidence,
        breakdown: parseBreakdown(offer.cost_breakdown),
        isCheapest: cheapest?.offer_id === offer.offer_id,
        deltaVsCheapest: cheapestCost
          ? dec(offer.effective_unit_cost).minus(cheapestCost)
          : dec(0),
      }))
      .sort((a, b) => a.effectiveUnitCost.comparedTo(b.effectiveUnitCost) || a.supplierName.localeCompare(b.supplierName, 'bs'));

    let currentMarginPct: Decimal | null = null;
    let marginShortfall: Decimal | null = null;
    let recommended: Decimal | null = null;

    if (cheapestCost) {
      if (row.current_sale_price !== null) {
        const margin = calculateMargin({
          salePrice: row.current_sale_price,
          salePriceIncludesVat: row.sale_price_includes_vat,
          vatRate: row.vat_rate,
          effectiveNetUnitCost: cheapestCost,
        });
        currentMarginPct = margin.marginPct;
        const target = dec(row.min_margin_pct);
        if (margin.marginPct.lessThan(target)) marginShortfall = target.minus(margin.marginPct);
      }
      try {
        recommended = recommendedMinSalePrice(
          cheapestCost,
          row.min_margin_pct,
          row.vat_rate,
          row.sale_price_includes_vat,
        );
      } catch {
        // A target margin of >= 100 % has no finite price; leave it unset.
        recommended = null;
      }
    }

    const spread =
      cheapestCost && highest ? dec(highest.effective_unit_cost).minus(cheapestCost) : null;

    const lastUpdatedAt = raw.reduce<string | null>(
      (latest, offer) => (latest === null || offer.imported_at > latest ? offer.imported_at : latest),
      null,
    );

    return {
      masterProductId: row.master_product_id,
      productName: row.product_name,
      internalSku: row.internal_sku,
      brand: row.brand,
      category: row.category,
      baseUnit: row.base_unit,
      salePrice: row.current_sale_price,
      salePriceIncludesVat: row.sale_price_includes_vat,
      vatRate: row.vat_rate,
      targetMarginPct: row.min_margin_pct,
      cheapestSupplierName: cheapest?.supplier_name ?? null,
      cheapestUnitCost: cheapestCost,
      spread,
      currentMarginPct,
      marginShortfall,
      recommendedMinSalePrice: recommended,
      offers: offerCells,
      unreviewedOffers: raw.filter((o) => o.match_status === 'needs_review').length,
      lastUpdatedAt,
    };
  });

  const filtered = filters.belowMarginOnly
    ? assembled.filter((row) => row.marginShortfall !== null)
    : assembled;

  // Sorts that depend on computed values are applied after assembly.
  if (filters.sort === 'margin') {
    filtered.sort((a, b) => {
      if (a.currentMarginPct === null) return 1;
      if (b.currentMarginPct === null) return -1;
      return a.currentMarginPct.comparedTo(b.currentMarginPct);
    });
  } else if (filters.sort === 'saving') {
    filtered.sort((a, b) => {
      const av = a.spread ?? dec(0);
      const bv = b.spread ?? dec(0);
      return bv.comparedTo(av);
    });
  }

  return {
    rows: filtered,
    total: count ?? filtered.length,
    page,
    pageSize,
    categories,
    suppliers,
    baseCurrency: org.base_currency,
  };
}

export { percentChange };
