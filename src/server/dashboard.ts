/**
 * Dashboard aggregation.
 *
 * Reads the comparison view and price history, then runs the deterministic
 * margin and alert rules from src/lib. No arithmetic happens in a component.
 */
import 'server-only';
import { calculateMargin } from '@/lib/cost';
import { dec, Decimal, roundMoney } from '@/lib/money';
import {
  DEFAULT_ALERT_THRESHOLDS,
  evaluateMargin,
  evaluateStaleSupplier,
  sortAlerts,
  unresolvedMatchAlert,
  type Alert,
  type AlertThresholds,
} from '@/lib/alerts';
import type { OrgContext } from './auth';

export interface DashboardData {
  latestImports: {
    id: string;
    supplierName: string;
    filename: string;
    status: string;
    createdAt: string;
    importedRows: number;
    rejectedRows: number;
    reviewRows: number;
  }[];
  supplierCount: number;
  productCount: number;
  priceIncreases: number;
  priceDecreases: number;
  lowMarginCount: number;
  noSupplierCount: number;
  unresolvedMatches: number;
  /** Sum over products of (highest current offer − cheapest), per base unit. */
  potentialSaving: Decimal;
  alerts: Alert[];
  hasAnyImport: boolean;
}

function thresholdsFrom(org: OrgContext['org']): AlertThresholds {
  return {
    ...DEFAULT_ALERT_THRESHOLDS,
    costIncreasePct: org.cost_increase_pct,
    costDecreasePct: org.cost_decrease_pct,
    unusualChangePct: org.unusual_change_pct,
    stalePriceListDays: org.stale_price_list_days,
  };
}

export async function loadDashboard(context: OrgContext, now = new Date()): Promise<DashboardData> {
  const { supabase, org } = context;
  const thresholds = thresholdsFrom(org);
  const alerts: Alert[] = [];

  /* ── recent imports ────────────────────────────────────────────────────── */
  const { data: imports } = await supabase
    .from('imports')
    .select('id, original_filename, status, created_at, imported_rows, rejected_rows, review_rows, supplier_id')
    .eq('org_id', org.id)
    .order('created_at', { ascending: false })
    .limit(5);

  const { data: suppliers } = await supabase
    .from('suppliers')
    .select('id, name, is_active')
    .eq('org_id', org.id);

  const supplierName = new Map((suppliers ?? []).map((s) => [s.id, s.name]));

  /* ── stale supplier price lists ────────────────────────────────────────── */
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
  for (const supplier of suppliers ?? []) {
    if (!supplier.is_active) continue;
    alerts.push(
      ...evaluateStaleSupplier(
        {
          supplierId: supplier.id,
          supplierName: supplier.name,
          lastImportAt: lastImportBySupplier.get(supplier.id) ?? null,
          now,
        },
        thresholds,
      ),
    );
  }

  /* ── comparison rows drive margins, savings and "no supplier" ──────────── */
  const { data: comparison } = await supabase
    .from('v_product_comparison')
    .select(
      'master_product_id, product_name, current_sale_price, sale_price_includes_vat, vat_rate, min_margin_pct, cheapest_unit_cost, highest_cost, offer_count, is_active',
    )
    .eq('org_id', org.id);

  let lowMarginCount = 0;
  let noSupplierCount = 0;
  let potentialSaving = dec(0);

  for (const row of comparison ?? []) {
    if (!row.is_active) continue;
    if (row.offer_count === 0 || row.cheapest_unit_cost === null) {
      noSupplierCount++;
      continue;
    }
    // "Potential saving" = what the organisation would stop overpaying if every
    // line moved from its most expensive current offer to the cheapest one.
    if (row.highest_cost !== null) {
      const diff = dec(row.highest_cost).minus(dec(row.cheapest_unit_cost));
      if (diff.greaterThan(0)) potentialSaving = potentialSaving.plus(diff);
    }

    if (row.current_sale_price !== null) {
      const margin = calculateMargin({
        salePrice: row.current_sale_price,
        salePriceIncludesVat: row.sale_price_includes_vat,
        vatRate: row.vat_rate,
        effectiveNetUnitCost: row.cheapest_unit_cost,
      });
      const marginAlerts = evaluateMargin({
        masterProductId: row.master_product_id,
        productName: row.product_name,
        currentMarginPct: margin.marginPct,
        targetMarginPct: row.min_margin_pct,
      });
      if (marginAlerts.length > 0) {
        lowMarginCount++;
        // Keep the dashboard readable: show the worst handful, count the rest.
        if (alerts.length < 25) alerts.push(...marginAlerts);
      }
    }
  }

  /* ── price movement since the previous import ──────────────────────────── */
  const sinceIso = new Date(now.getTime() - 30 * 86_400_000).toISOString();
  const { data: history } = await supabase
    .from('price_history')
    .select('change_pct')
    .eq('org_id', org.id)
    .not('previous_cost', 'is', null)
    .gte('recorded_at', sinceIso);

  let priceIncreases = 0;
  let priceDecreases = 0;
  for (const row of history ?? []) {
    if (row.change_pct === null) continue;
    const change = dec(row.change_pct);
    if (change.greaterThanOrEqualTo(dec(thresholds.costIncreasePct))) priceIncreases++;
    else if (change.lessThanOrEqualTo(dec(thresholds.costDecreasePct).neg())) priceDecreases++;
  }

  /* ── review queue ──────────────────────────────────────────────────────── */
  const { count: unresolved } = await supabase
    .from('supplier_products')
    .select('id', { count: 'exact', head: true })
    .eq('org_id', org.id)
    .in('match_status', ['needs_review', 'unmatched']);

  const unresolvedMatches = unresolved ?? 0;
  const unresolvedAlert = unresolvedMatchAlert(unresolvedMatches);
  if (unresolvedAlert) alerts.push(unresolvedAlert);

  const { count: productCount } = await supabase
    .from('master_products')
    .select('id', { count: 'exact', head: true })
    .eq('org_id', org.id)
    .eq('is_active', true);

  return {
    latestImports: (imports ?? []).map((row) => ({
      id: row.id,
      supplierName: supplierName.get(row.supplier_id) ?? 'nepoznat dobavljač',
      filename: row.original_filename,
      status: row.status,
      createdAt: row.created_at,
      importedRows: row.imported_rows,
      rejectedRows: row.rejected_rows,
      reviewRows: row.review_rows,
    })),
    supplierCount: (suppliers ?? []).filter((s) => s.is_active).length,
    productCount: productCount ?? 0,
    priceIncreases,
    priceDecreases,
    lowMarginCount,
    noSupplierCount,
    unresolvedMatches,
    potentialSaving: roundMoney(potentialSaving),
    alerts: sortAlerts(alerts).slice(0, 20),
    hasAnyImport: (imports ?? []).length > 0,
  };
}
