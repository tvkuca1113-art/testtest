/**
 * Re-express a master product's current offers after its base unit or pack
 * quantity changes.
 *
 * Without this, editing a product from "kom" to "m" would leave every stored
 * effective cost silently denominated in the old unit — the worst possible
 * failure for a comparison tool, because the numbers would still look fine.
 */
import 'server-only';
import { calculateEffectiveUnitCost } from '@/lib/cost';
import type { Json } from '@/lib/database.types';
import type { OrgContext } from './auth';

export interface RecomputeResult {
  updated: number;
  warnings: string[];
}

export async function recomputeOffersForProduct(
  context: OrgContext,
  masterProductId: string,
): Promise<RecomputeResult> {
  const { supabase, org } = context;
  const warnings: string[] = [];

  const { data: master } = await supabase
    .from('master_products')
    .select('id, base_unit, pack_qty, name')
    .eq('id', masterProductId)
    .eq('org_id', org.id)
    .maybeSingle();
  if (!master) return { updated: 0, warnings };

  const { data: offers } = await supabase
    .from('supplier_offers')
    .select('*')
    .eq('org_id', org.id)
    .eq('master_product_id', masterProductId)
    .eq('is_current', true);
  if (!offers || offers.length === 0) return { updated: 0, warnings };

  let updated = 0;
  for (const offer of offers) {
    // The offer's own pack quantity is what the supplier's file stated; the
    // master's value is only a fallback for files with no pack column, and by
    // this point that fallback has already been applied.
    const packQty = offer.pack_qty;

    let effectiveNet = offer.effective_unit_cost;
    let effectiveGross = offer.effective_gross_unit_cost;
    let steps: Json = offer.cost_breakdown;
    let baseUnit = master.base_unit;

    try {
      const breakdown = calculateEffectiveUnitCost({
        sourcePrice: offer.net_unit_price,
        priceIncludesVat: false,
        vatRate: offer.vat_rate,
        discountPct: offer.discount_pct,
        additionalCostPct: offer.additional_cost_pct,
        additionalCostAbs: offer.additional_cost_abs,
        currency: offer.currency,
        baseCurrency: org.base_currency,
        exchangeRate: offer.exchange_rate,
        sourceUnit: offer.source_unit,
        baseUnit: master.base_unit,
        packQty,
      });
      effectiveNet = breakdown.effectiveNetUnitCost.toString();
      effectiveGross = breakdown.effectiveGrossUnitCost.toString();
      steps = breakdown.steps as unknown as Json;
      for (const warning of breakdown.warnings) {
        if (warnings.length < 5) warnings.push(`${master.name}: ${warning.message}`);
      }
    } catch (error) {
      baseUnit = offer.source_unit;
      if (warnings.length < 5) {
        warnings.push(
          `${master.name}: ${error instanceof Error ? error.message : 'obračun nije uspio'} — cijena je zadržana u jedinici dobavljača.`,
        );
      }
    }

    const { error } = await supabase
      .from('supplier_offers')
      .update({
        base_unit: baseUnit,
        effective_unit_cost: effectiveNet,
        effective_gross_unit_cost: effectiveGross,
        cost_breakdown: steps,
      })
      .eq('id', offer.id)
      .eq('org_id', org.id);
    if (!error) updated++;
  }

  return { updated, warnings };
}
