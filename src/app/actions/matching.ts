'use server';

/**
 * Review-queue actions: confirm, reject, reassign or create-from-supplier-row.
 *
 * Every confirmation optionally writes a `match_rules` entry, which is what
 * makes the correction stick across future imports — the defensible asset of
 * the product.
 */
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { calculateEffectiveUnitCost } from '@/lib/cost';
import { normalizeProductName } from '@/lib/normalize';
import { AuthorizationError, requireMember } from '@/server/auth';
import { recordAnalytics, recordAudit } from '@/server/audit';
import type { Json } from '@/lib/database.types';

export interface FormState {
  error?: string;
  message?: string;
}

const idSchema = z.string().uuid();

/**
 * Re-express a supplier product's current offer against a (new) master
 * product's base unit, so the comparison table stays apples-to-apples the
 * moment a match changes.
 */
async function recomputeCurrentOffer(
  context: Awaited<ReturnType<typeof requireMember>>,
  supplierProductId: string,
  masterProductId: string | null,
): Promise<void> {
  const { supabase, org } = context;

  const { data: offer } = await supabase
    .from('supplier_offers')
    .select('*')
    .eq('supplier_product_id', supplierProductId)
    .eq('is_current', true)
    .maybeSingle();
  if (!offer) return;

  let baseUnit = offer.source_unit;
  let packQty = offer.pack_qty;
  if (masterProductId) {
    const { data: master } = await supabase
      .from('master_products')
      .select('base_unit, pack_qty')
      .eq('id', masterProductId)
      .eq('org_id', org.id)
      .maybeSingle();
    if (master) {
      baseUnit = master.base_unit;
      // The offer's stored pack quantity already reflects what the supplier's
      // file said, so it is authoritative here.
      packQty = offer.pack_qty;
    }
  }

  let effectiveNet = offer.effective_unit_cost;
  let effectiveGross = offer.effective_gross_unit_cost;
  let steps: Json = offer.cost_breakdown;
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
      baseUnit,
      packQty,
    });
    effectiveNet = breakdown.effectiveNetUnitCost.toString();
    effectiveGross = breakdown.effectiveGrossUnitCost.toString();
    steps = breakdown.steps as unknown as Json;
  } catch {
    // Incompatible units: keep the supplier's own frame rather than a wrong number.
    baseUnit = offer.source_unit;
  }

  await supabase
    .from('supplier_offers')
    .update({
      master_product_id: masterProductId,
      base_unit: baseUnit,
      pack_qty: packQty,
      effective_unit_cost: effectiveNet,
      effective_gross_unit_cost: effectiveGross,
      cost_breakdown: steps,
    })
    .eq('id', offer.id)
    .eq('org_id', org.id);
}

function revalidateMatchViews(): void {
  revalidatePath('/poklapanja');
  revalidatePath('/poredjenje');
  revalidatePath('/pregled');
  revalidatePath('/marze');
}

const confirmSchema = z.object({
  supplierProductId: idSchema,
  masterProductId: idSchema,
  saveRule: z.union([z.literal('on'), z.literal(''), z.undefined()]).transform((v) => v === 'on'),
});

export async function confirmMatchAction(_prev: FormState, formData: FormData): Promise<FormState> {
  let context;
  try {
    context = await requireMember();
  } catch (error) {
    return { error: error instanceof AuthorizationError ? error.message : 'Nemate ovlaštenje.' };
  }
  const { supabase, org, user } = context;

  const parsed = confirmSchema.safeParse({
    supplierProductId: formData.get('supplierProductId'),
    masterProductId: formData.get('masterProductId'),
    saveRule: formData.get('saveRule') ?? '',
  });
  if (!parsed.success) return { error: 'Neispravni podaci za potvrdu poklapanja.' };

  const { data: supplierProduct } = await supabase
    .from('supplier_products')
    .select('id, supplier_id, supplier_sku_norm, normalized_name, original_name')
    .eq('id', parsed.data.supplierProductId)
    .eq('org_id', org.id)
    .maybeSingle();
  if (!supplierProduct) return { error: 'Artikal dobavljača nije pronađen.' };

  const { data: master } = await supabase
    .from('master_products')
    .select('id, name')
    .eq('id', parsed.data.masterProductId)
    .eq('org_id', org.id)
    .maybeSingle();
  if (!master) return { error: 'Proizvod nije pronađen u vašoj organizaciji.' };

  const { error } = await supabase
    .from('supplier_products')
    .update({
      master_product_id: master.id,
      match_status: 'confirmed',
      match_method: 'manual',
      match_confidence: '1',
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', supplierProduct.id)
    .eq('org_id', org.id);
  if (error) return { error: `Potvrda nije spremljena: ${error.message}` };

  await recomputeCurrentOffer(context, supplierProduct.id, master.id);

  if (parsed.data.saveRule) {
    // Key the rule on the SKU when there is one (stable across renames),
    // otherwise on the normalized name.
    const rule: {
      org_id: string;
      supplier_id: string;
      supplier_sku_norm: string | null;
      normalized_name: string | null;
      master_product_id: string;
      created_by: string;
    } = supplierProduct.supplier_sku_norm
      ? {
          org_id: org.id,
          supplier_id: supplierProduct.supplier_id,
          supplier_sku_norm: supplierProduct.supplier_sku_norm,
          normalized_name: null,
          master_product_id: master.id,
          created_by: user.id,
        }
      : {
          org_id: org.id,
          supplier_id: supplierProduct.supplier_id,
          supplier_sku_norm: null,
          normalized_name: supplierProduct.normalized_name,
          master_product_id: master.id,
          created_by: user.id,
        };

    const { error: ruleError } = await supabase.from('match_rules').upsert(rule, {
      onConflict: supplierProduct.supplier_sku_norm ? 'supplier_id,supplier_sku_norm' : 'supplier_id,normalized_name',
    });
    if (ruleError) {
      // The match itself is saved; only the reusable rule failed.
      return {
        message: 'Poklapanje je potvrđeno, ali pravilo za buduće uvoze nije spremljeno.',
      };
    }
    await recordAudit(supabase, {
      orgId: org.id,
      actorId: user.id,
      action: 'match.rule_saved',
      entityType: 'supplier_product',
      entityId: supplierProduct.id,
      metadata: { master_product_id: master.id },
    });
  }

  await recordAudit(supabase, {
    orgId: org.id,
    actorId: user.id,
    action: 'match.confirmed',
    entityType: 'supplier_product',
    entityId: supplierProduct.id,
    metadata: { master_product_id: master.id, rule_saved: parsed.data.saveRule },
  });
  await recordAnalytics(supabase, 'match_confirmed', { orgId: org.id, userId: user.id });

  revalidateMatchViews();
  return { message: 'Poklapanje je potvrđeno.' };
}

export async function rejectMatchAction(_prev: FormState, formData: FormData): Promise<FormState> {
  let context;
  try {
    context = await requireMember();
  } catch (error) {
    return { error: error instanceof AuthorizationError ? error.message : 'Nemate ovlaštenje.' };
  }
  const { supabase, org, user } = context;

  const id = idSchema.safeParse(formData.get('supplierProductId'));
  if (!id.success) return { error: 'Neispravan artikal.' };

  const { error } = await supabase
    .from('supplier_products')
    .update({
      master_product_id: null,
      match_status: 'rejected',
      match_method: 'manual',
      match_confidence: null,
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', id.data)
    .eq('org_id', org.id);
  if (error) return { error: `Odbacivanje nije spremljeno: ${error.message}` };

  await recomputeCurrentOffer(context, id.data, null);

  await recordAudit(supabase, {
    orgId: org.id,
    actorId: user.id,
    action: 'match.rejected',
    entityType: 'supplier_product',
    entityId: id.data,
  });
  await recordAnalytics(supabase, 'match_rejected', { orgId: org.id, userId: user.id });

  revalidateMatchViews();
  return { message: 'Poklapanje je odbačeno. Artikal ostaje bez povezanog proizvoda.' };
}

/**
 * Create a brand-new master product from a supplier row and link it.
 * Used when the review queue offers no acceptable candidate.
 */
export async function createProductFromSupplierAction(_prev: FormState, formData: FormData): Promise<FormState> {
  let context;
  try {
    context = await requireMember();
  } catch (error) {
    return { error: error instanceof AuthorizationError ? error.message : 'Nemate ovlaštenje.' };
  }
  const { supabase, org, user, plan } = context;

  const id = idSchema.safeParse(formData.get('supplierProductId'));
  if (!id.success) return { error: 'Neispravan artikal.' };
  const saveRule = formData.get('saveRule') === 'on';

  const { data: supplierProduct } = await supabase
    .from('supplier_products')
    .select('*')
    .eq('id', id.data)
    .eq('org_id', org.id)
    .maybeSingle();
  if (!supplierProduct) return { error: 'Artikal dobavljača nije pronađen.' };

  const { count } = await supabase
    .from('master_products')
    .select('id', { count: 'exact', head: true })
    .eq('org_id', org.id)
    .eq('is_active', true);
  if ((count ?? 0) >= plan.maxMasterProducts) {
    return { error: `Paket "${plan.name}" dozvoljava ${plan.maxMasterProducts} proizvoda.` };
  }

  const { data: created, error } = await supabase
    .from('master_products')
    .insert({
      org_id: org.id,
      name: supplierProduct.original_name.slice(0, 300),
      normalized_name: supplierProduct.normalized_name || normalizeProductName(supplierProduct.original_name),
      brand: supplierProduct.brand,
      mpn: supplierProduct.mpn,
      ean: supplierProduct.ean,
      category: supplierProduct.category,
      base_unit: supplierProduct.source_unit,
      pack_qty: supplierProduct.pack_qty,
      min_margin_pct: org.default_target_margin,
      vat_rate: org.default_vat_rate,
    })
    .select('id')
    .single();

  if (error) {
    if (error.code === '23505') {
      return { error: 'Proizvod sa istim EAN-om ili internom šifrom već postoji.' };
    }
    return { error: `Proizvod nije kreiran: ${error.message}` };
  }

  const link = new FormData();
  link.set('supplierProductId', supplierProduct.id);
  link.set('masterProductId', created.id);
  if (saveRule) link.set('saveRule', 'on');
  const result = await confirmMatchAction({}, link);

  await recordAudit(supabase, {
    orgId: org.id,
    actorId: user.id,
    action: 'product.created',
    entityType: 'master_product',
    entityId: created.id,
    metadata: { from_supplier_product: supplierProduct.id },
  });

  revalidateMatchViews();
  revalidatePath('/proizvodi');
  return result.error ? result : { message: 'Novi proizvod je kreiran i povezan.' };
}

/** Ask Anthropic about one uncertain row, on demand from the review queue. */
export async function requestAiSuggestionAction(_prev: FormState, formData: FormData): Promise<FormState> {
  let context;
  try {
    context = await requireMember();
  } catch (error) {
    return { error: error instanceof AuthorizationError ? error.message : 'Nemate ovlaštenje.' };
  }
  const { supabase, org, user, plan } = context;

  if (!org.ai_matching_enabled) return { error: 'AI pomoć je isključena u Postavkama.' };
  if (!plan.features.aiMatching) {
    return { error: `AI pomoć nije uključena u paket "${plan.name}".` };
  }

  const id = idSchema.safeParse(formData.get('supplierProductId'));
  if (!id.success) return { error: 'Neispravan artikal.' };

  const { data: supplierProduct } = await supabase
    .from('supplier_products')
    .select('*')
    .eq('id', id.data)
    .eq('org_id', org.id)
    .maybeSingle();
  if (!supplierProduct) return { error: 'Artikal dobavljača nije pronađen.' };

  // Candidates: the current suggestion plus the stored alternatives.
  const alternativeIds = Array.isArray(supplierProduct.match_alternatives)
    ? (supplierProduct.match_alternatives as { masterProductId?: string }[])
        .map((alt) => alt?.masterProductId)
        .filter((value): value is string => typeof value === 'string')
    : [];
  const candidateIds = [supplierProduct.master_product_id, ...alternativeIds].filter(
    (value): value is string => typeof value === 'string',
  );
  if (candidateIds.length === 0) {
    return { error: 'Nema kandidata za poređenje. Odaberite proizvod ručno ili kreirajte novi.' };
  }

  const { data: candidates } = await supabase
    .from('master_products')
    .select('id, internal_sku, name, brand, mpn, ean, base_unit, pack_qty, category')
    .eq('org_id', org.id)
    .in('id', candidateIds);
  if (!candidates || candidates.length === 0) return { error: 'Kandidati nisu pronađeni.' };

  const { isAiConfigured, suggestMatchWithAi } = await import('@/lib/matching/ai');
  if (!isAiConfigured()) {
    return { error: 'ANTHROPIC_API_KEY nije postavljen na serveru.' };
  }

  const outcome = await suggestMatchWithAi(
    {
      supplierId: supplierProduct.supplier_id,
      supplierSku: supplierProduct.supplier_sku,
      name: supplierProduct.original_name,
      brand: supplierProduct.brand,
      mpn: supplierProduct.mpn,
      ean: supplierProduct.ean,
      unit: supplierProduct.source_unit,
      packQty: supplierProduct.pack_qty,
      category: supplierProduct.category,
    },
    candidates.map((c) => ({
      id: c.id,
      internalSku: c.internal_sku,
      name: c.name,
      brand: c.brand,
      mpn: c.mpn,
      ean: c.ean,
      baseUnit: c.base_unit,
      packQty: c.pack_qty,
      category: c.category,
    })),
  );

  await recordAnalytics(supabase, outcome.ok ? 'ai_match_requested' : 'ai_match_failed', {
    orgId: org.id,
    userId: user.id,
  });

  if (!outcome.ok) {
    // AI failure never blocks the workflow — the row simply stays in review.
    return { error: `${outcome.error} Stavka ostaje na ručnom pregledu.` };
  }

  const suggestion = outcome.suggestion;
  const target = candidates.find((c) => c.id === outcome.masterProductId);
  const reasons = [
    { code: 'ai_suggestion', label: 'AI prijedlog', detail: suggestion.reasoning },
    ...suggestion.fields_requiring_review.map((field) => ({
      code: 'ai_review_field',
      label: 'Polje za provjeru',
      detail: field,
    })),
  ];
  const conflicts = suggestion.conflicting_attributes.map((attr) => ({
    code: 'ai_conflict',
    label: 'AI je uočio razliku',
    detail: attr,
  }));

  // The suggestion is STORED but the status stays needs_review: an AI opinion
  // is never a decision.
  await supabase
    .from('supplier_products')
    .update({
      match_reasons: reasons as unknown as Json,
      match_conflicts: conflicts as unknown as Json,
      match_status: 'needs_review',
      match_method: 'ai_assisted',
      match_confidence: Math.min(suggestion.confidence, Number(org.auto_accept_threshold) - 0.01).toFixed(4),
      ...(target ? { master_product_id: target.id } : {}),
    })
    .eq('id', supplierProduct.id)
    .eq('org_id', org.id);

  revalidatePath('/poklapanja');
  return {
    message: suggestion.likely_match
      ? `AI predlaže: ${target?.name ?? 'poznati proizvod'} (${Math.round(suggestion.confidence * 100)} %). Potvrdite ili odbacite.`
      : `AI ne nalazi poklapanje: ${suggestion.reasoning}`,
  };
}
