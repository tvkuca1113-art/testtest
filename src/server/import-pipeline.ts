/**
 * The import pipeline: parsed sheet -> validated rows -> matched products ->
 * persisted offers, price history and counters.
 *
 * ── WHY THE FILE IS UPLOADED TWICE ─────────────────────────────────────────
 * The workflow is preview -> map -> import. We deliberately do NOT persist the
 * raw upload between those steps:
 *   - supplier price lists are confidential, and the least risky place to keep
 *     one is nowhere;
 *   - it removes the Supabase Storage dependency (and its bucket policies)
 *     from the MVP entirely;
 *   - it removes any cleanup job for abandoned uploads.
 * The cost is that the browser re-sends the same file when the user confirms
 * the mapping. At the 8 MB cap that is a fair trade.
 *
 * ── PERFORMANCE ────────────────────────────────────────────────────────────
 * Everything is batched. A 20 000-row import performs a bounded number of
 * round-trips (roughly rows/500 per table), not one per row.
 */
import 'server-only';
import { calculateEffectiveUnitCost } from '@/lib/cost';
import { dec, percentChange } from '@/lib/money';
import { normalizeProductName } from '@/lib/normalize';
import {
  buildMatchIndex,
  matchProduct,
  type MatchIndex,
} from '@/lib/matching/engine';
import { applyAiSuggestion } from '@/lib/matching/apply-ai';
import { DEFAULT_THRESHOLDS, type MatchResult, type MatchThresholds, type SavedMatchRule } from '@/lib/matching/types';
import type { ColumnMapping, NormalizedRow, OrgSettings, RejectedRow, SupplierDefaults } from '@/lib/import/rows';
import { inferBaseUnit, processRows } from '@/lib/import/rows';
import type { ParsedSheet } from '@/lib/import/parse';
import { checkLimit, type PlanLimits } from '@/lib/plans';
import type {
  Json,
  MasterProductRow,
  MatchMethodDb,
  MatchStatusDb,
  SupplierRow,
} from '@/lib/database.types';
import type { OrgContext } from './auth';
import { recordAnalytics, recordAudit } from './audit';
import type { Db } from './supabase';

/** Rows per database round-trip. Keeps request bodies well under any limit. */
const BATCH_SIZE = 500;

/**
 * Hard cap on AI calls per import. Each call costs money and adds latency; the
 * deterministic engine handles the overwhelming majority of rows, and anything
 * beyond this cap simply lands in the review queue as usual.
 */
const MAX_AI_CALLS_PER_IMPORT = 25;

export interface ImportOptions {
  /**
   * Create a master product for every row that matched nothing. Essential for
   * the very first import (an empty catalogue can never match anything) and
   * optional afterwards.
   */
  createMissingProducts: boolean;
  /** Ask Anthropic about rows in the uncertain band. Requires org + plan opt-in. */
  useAi: boolean;
  validFrom: string | null;
}

export interface ImportSummary {
  importId: string;
  totalRows: number;
  importedRows: number;
  rejectedRows: number;
  duplicateRows: number;
  autoMatchedRows: number;
  reviewRows: number;
  unmatchedRows: number;
  createdProducts: number;
  priceChanges: number;
  aiCalls: number;
  aiErrors: string[];
  truncated: boolean;
  warnings: string[];
}

function chunk<T>(items: readonly T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

function supplierDefaultsFrom(supplier: SupplierRow): SupplierDefaults {
  return {
    defaultUnit: supplier.default_unit,
    defaultCurrency: supplier.default_currency,
    defaultVatRate: supplier.default_vat_rate,
    pricesIncludeVat: supplier.prices_include_vat,
    defaultDiscountPct: supplier.default_discount_pct,
    additionalCostPct: supplier.additional_cost_pct,
    additionalCostAbs: supplier.additional_cost_abs,
    stripPrefixes: supplier.strip_prefixes ?? [],
  };
}

async function loadOrgSettings(supabase: Db, orgId: string, baseCurrency: string): Promise<OrgSettings> {
  const { data, error } = await supabase
    .from('exchange_rates')
    .select('currency, rate, valid_from')
    .eq('org_id', orgId)
    .order('valid_from', { ascending: false });

  if (error) throw new Error(`Ne mogu učitati kurseve valuta: ${error.message}`);

  const rates: Record<string, string> = {};
  for (const row of data ?? []) {
    // Rows arrive newest-first, so the first entry per currency is the current one.
    if (!(row.currency in rates)) rates[row.currency] = row.rate;
  }
  return { baseCurrency, exchangeRates: rates };
}

/** Load every active master product. Bounded by the plan's product cap. */
async function loadMasterProducts(supabase: Db, orgId: string): Promise<MasterProductRow[]> {
  const all: MasterProductRow[] = [];
  const pageSize = 1000;
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await supabase
      .from('master_products')
      .select('*')
      .eq('org_id', orgId)
      .eq('is_active', true)
      .order('created_at', { ascending: true })
      .range(from, from + pageSize - 1);
    if (error) throw new Error(`Ne mogu učitati proizvode: ${error.message}`);
    if (!data || data.length === 0) break;
    all.push(...data);
    if (data.length < pageSize) break;
  }
  return all;
}

function toMatchIndex(products: readonly MasterProductRow[], stripPrefixes: readonly string[]): MatchIndex {
  return buildMatchIndex(
    products.map((p) => ({
      id: p.id,
      internalSku: p.internal_sku,
      name: p.name,
      brand: p.brand,
      mpn: p.mpn,
      ean: p.ean,
      baseUnit: p.base_unit,
      packQty: p.pack_qty,
      category: p.category,
    })),
    stripPrefixes,
  );
}

const STATUS_TO_DB: Record<MatchResult['status'], MatchStatusDb> = {
  auto_matched: 'auto_matched',
  needs_review: 'needs_review',
  unmatched: 'unmatched',
  confirmed: 'confirmed',
  rejected: 'rejected',
};

/**
 * Run one import end to end.
 *
 * Throws only on failures that make the whole import meaningless (missing
 * supplier, unreadable settings, plan limit). Row-level problems are collected
 * into the summary and the rejected-rows report instead.
 */
export async function runImport(
  context: OrgContext,
  params: {
    importId: string;
    supplier: SupplierRow;
    sheet: ParsedSheet;
    mapping: ColumnMapping;
    options: ImportOptions;
  },
): Promise<ImportSummary> {
  const { supabase, org, user } = context;
  const { importId, supplier, sheet, mapping, options } = params;
  const warnings: string[] = [];
  const aiErrors: string[] = [];

  const orgSettings = await loadOrgSettings(supabase, org.id, org.base_currency);
  const supplierDefaults = supplierDefaultsFrom(supplier);

  /* ── 1. validate + normalize every row (pure, deterministic) ───────────── */
  const { rows, rejected, duplicates } = processRows(sheet.rows, mapping, supplierDefaults, orgSettings);

  if (sheet.truncated) {
    warnings.push(
      `Datoteka ima ${sheet.totalRowsInFile} redova — obrađeno je prvih ${sheet.rows.length}.`,
    );
  }

  /* ── 2. match against the master catalogue ─────────────────────────────── */
  let masterProducts = await loadMasterProducts(supabase, org.id);
  let index = toMatchIndex(masterProducts, supplierDefaults.stripPrefixes);

  const { data: ruleRows, error: ruleError } = await supabase
    .from('match_rules')
    .select('supplier_id, supplier_sku_norm, normalized_name, master_product_id')
    .eq('org_id', org.id);
  if (ruleError) throw new Error(`Ne mogu učitati pravila poklapanja: ${ruleError.message}`);

  const savedRules: SavedMatchRule[] = (ruleRows ?? []).map((r) => ({
    supplierId: r.supplier_id,
    supplierSkuNorm: r.supplier_sku_norm,
    normalizedName: r.normalized_name,
    masterProductId: r.master_product_id,
  }));

  const thresholds: MatchThresholds = {
    ...DEFAULT_THRESHOLDS,
    autoAccept: Number(org.auto_accept_threshold),
    review: Number(org.review_threshold),
    aiLower: Number(org.review_threshold),
  };

  const matches = new Map<number, MatchResult>();
  for (const row of rows) {
    matches.set(
      row.rowNumber,
      matchProduct(
        {
          supplierId: supplier.id,
          supplierSku: row.supplierSku,
          name: row.originalName,
          brand: row.brand,
          mpn: row.mpn,
          ean: row.ean,
          unit: row.sourceUnit,
          packQty: row.packQty,
          category: row.category,
        },
        index,
        savedRules,
        { thresholds, stripPrefixes: supplierDefaults.stripPrefixes },
      ),
    );
  }

  /* ── 3. optional AI assistance for the uncertain band ──────────────────── */
  let aiCalls = 0;
  if (options.useAi) {
    const { isAiConfigured, suggestMatchWithAi } = await import('@/lib/matching/ai');
    if (!isAiConfigured()) {
      warnings.push('AI pomoć je uključena, ali ANTHROPIC_API_KEY nije postavljen na serveru.');
    } else {
      const byId = new Map(masterProducts.map((p) => [p.id, p]));
      for (const row of rows) {
        if (aiCalls >= MAX_AI_CALLS_PER_IMPORT) break;
        const result = matches.get(row.rowNumber);
        if (!result || result.status !== 'needs_review') continue;

        const candidateIds = [result.best, ...result.alternatives]
          .filter((c) => c !== null)
          .map((c) => c.masterProductId);
        const candidates = candidateIds
          .map((id) => byId.get(id))
          .filter((p): p is MasterProductRow => p !== undefined)
          .map((p) => ({
            id: p.id,
            internalSku: p.internal_sku,
            name: p.name,
            brand: p.brand,
            mpn: p.mpn,
            ean: p.ean,
            baseUnit: p.base_unit,
            packQty: p.pack_qty,
            category: p.category,
          }));
        if (candidates.length === 0) continue;

        aiCalls++;
        const outcome = await suggestMatchWithAi(
          {
            supplierId: supplier.id,
            supplierSku: row.supplierSku,
            name: row.originalName,
            brand: row.brand,
            mpn: row.mpn,
            ean: row.ean,
            unit: row.sourceUnit,
            packQty: row.packQty,
            category: row.category,
          },
          candidates,
        );

        if (outcome.ok) {
          // Never auto-accepted: applyAiSuggestion always leaves the row in the
          // review queue, so an AI failure and an AI success differ only in how
          // much help the reviewer gets.
          matches.set(row.rowNumber, applyAiSuggestion(result, { ...outcome.suggestion, masterProductId: outcome.masterProductId }, thresholds));
        } else if (aiErrors.length < 3) {
          aiErrors.push(outcome.error);
        }
      }
      await recordAnalytics(supabase, 'ai_match_requested', { orgId: org.id, userId: user.id, value: aiCalls });
      if (aiErrors.length > 0) {
        await recordAnalytics(supabase, 'ai_match_failed', { orgId: org.id, value: aiErrors.length });
      }
    }
  }

  /* ── 4. create master products for rows that matched nothing ───────────── */
  let createdProducts = 0;
  if (options.createMissingProducts) {
    const unmatchedRows = rows.filter((row) => matches.get(row.rowNumber)?.best == null);
    if (unmatchedRows.length > 0) {
      const created = await createMasterProducts(
        supabase,
        org.id,
        context.plan,
        masterProducts.length,
        unmatchedRows,
      );
      createdProducts = created.products.length;
      if (created.limitMessage) warnings.push(created.limitMessage);

      if (created.products.length > 0) {
        masterProducts = [...masterProducts, ...created.products];
        index = toMatchIndex(masterProducts, supplierDefaults.stripPrefixes);
        // Link each new product back to the row that produced it.
        for (const [rowNumber, productId] of created.byRowNumber) {
          matches.set(rowNumber, {
            status: 'auto_matched',
            best: {
              masterProductId: productId,
              confidence: 1,
              method: 'fuzzy',
              reasons: [
                {
                  code: 'created_from_import',
                  label: 'Novi proizvod kreiran iz ovog cjenovnika',
                  detail: 'Nije pronađen postojeći proizvod, pa je kreiran novi.',
                },
              ],
              conflicts: [],
            },
            alternatives: [],
            usedAi: false,
          });
        }
      }
    }
  }

  const productById = new Map(masterProducts.map((p) => [p.id, p]));

  /* ── 5. persist supplier products ──────────────────────────────────────── */
  const supplierProductIds = await upsertSupplierProducts(supabase, {
    orgId: org.id,
    supplierId: supplier.id,
    importId,
    rows,
    matches,
  });

  /* ── 6. persist offers, recomputed against each master's base unit ─────── */
  const persistResult = await persistOffers(supabase, {
    orgId: org.id,
    supplierId: supplier.id,
    importId,
    supplierDefaults,
    orgSettings,
    rows,
    matches,
    supplierProductIds,
    productById,
    validFrom: options.validFrom,
  });
  warnings.push(...persistResult.warnings);

  /* ── 7. rejected + duplicate rows, kept for the downloadable report ────── */
  await persistRejectedRows(supabase, org.id, importId, rejected, duplicates);

  /* ── 8. counters ───────────────────────────────────────────────────────── */
  let autoMatchedRows = 0;
  let reviewRows = 0;
  let unmatchedRows = 0;
  for (const row of rows) {
    const status = matches.get(row.rowNumber)?.status ?? 'unmatched';
    if (status === 'auto_matched' || status === 'confirmed') autoMatchedRows++;
    else if (status === 'needs_review') reviewRows++;
    else unmatchedRows++;
  }

  const summary: ImportSummary = {
    importId,
    totalRows: sheet.rows.length,
    importedRows: persistResult.offerCount,
    rejectedRows: rejected.length,
    duplicateRows: duplicates.length,
    autoMatchedRows,
    reviewRows,
    unmatchedRows,
    createdProducts,
    priceChanges: persistResult.priceChanges,
    aiCalls,
    aiErrors,
    truncated: sheet.truncated,
    warnings,
  };

  const status: 'completed' | 'partially_failed' =
    rejected.length > 0 || aiErrors.length > 0 ? 'partially_failed' : 'completed';

  const { error: updateError } = await supabase
    .from('imports')
    .update({
      status,
      column_mapping: mapping as unknown as Json,
      total_rows: summary.totalRows,
      imported_rows: summary.importedRows,
      rejected_rows: summary.rejectedRows,
      duplicate_rows: summary.duplicateRows,
      auto_matched_rows: summary.autoMatchedRows,
      review_rows: summary.reviewRows,
      unmatched_rows: summary.unmatchedRows,
      truncated: summary.truncated,
      valid_from: options.validFrom,
      // The preview is only needed while mapping; drop it once we are done so
      // no slice of the supplier's file lingers in the database.
      preview_rows: [] as unknown as Json,
      error_message: warnings.length > 0 ? warnings.join(' ') : null,
      completed_at: new Date().toISOString(),
    })
    .eq('id', importId)
    .eq('org_id', org.id);
  if (updateError) throw new Error(`Ne mogu ažurirati uvoz: ${updateError.message}`);

  await recordAudit(supabase, {
    orgId: org.id,
    actorId: user.id,
    action: 'import.completed',
    entityType: 'import',
    entityId: importId,
    metadata: {
      supplier_id: supplier.id,
      imported: summary.importedRows,
      rejected: summary.rejectedRows,
      auto_matched: summary.autoMatchedRows,
      review: summary.reviewRows,
      created_products: summary.createdProducts,
    },
  });
  await recordAnalytics(supabase, 'import_completed', { orgId: org.id, userId: user.id });
  await recordAnalytics(supabase, 'rows_imported', { orgId: org.id, value: summary.importedRows });
  await recordAnalytics(supabase, 'auto_match', { orgId: org.id, value: summary.autoMatchedRows });

  return summary;
}

/* ────────────────────────────── persistence ─────────────────────────────── */

async function createMasterProducts(
  supabase: Db,
  orgId: string,
  plan: PlanLimits,
  existingCount: number,
  unmatchedRows: readonly NormalizedRow[],
): Promise<{ products: MasterProductRow[]; byRowNumber: Map<number, string>; limitMessage?: string }> {
  const byRowNumber = new Map<number, string>();
  const headroom = Math.max(0, plan.maxMasterProducts - existingCount);

  let limitMessage: string | undefined;
  let toCreate = unmatchedRows;
  if (unmatchedRows.length > headroom) {
    const check = checkLimit(plan, { suppliers: 0, masterProducts: existingCount, importsThisMonth: 0, members: 0 }, 'master_products');
    limitMessage =
      check.message ??
      `Paket dozvoljava ${plan.maxMasterProducts} proizvoda. Kreirano je ${headroom} od ${unmatchedRows.length} novih.`;
    toCreate = unmatchedRows.slice(0, headroom);
  }
  if (toCreate.length === 0) return { products: [], byRowNumber, limitMessage };

  // Two supplier rows can normalise to the same product; create it once.
  const seen = new Set<string>();
  const payload: { row: NormalizedRow; insert: Record<string, unknown> }[] = [];
  for (const row of toCreate) {
    const key = row.normalizedName || row.originalName.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    payload.push({
      row,
      insert: {
        org_id: orgId,
        name: row.originalName.slice(0, 300),
        normalized_name: row.normalizedName,
        brand: row.brand,
        mpn: row.mpn,
        // Only a checksum-valid EAN reaches this far, but a duplicate would
        // violate the unique index and abort the batch — leave it for the user.
        ean: null,
        category: row.category,
        // A 4 m pipe priced per piece must become a product measured in
        // metres, or it can never be compared with a supplier who prices per
        // metre. See inferBaseUnit for the (deliberately narrow) rule.
        base_unit: inferBaseUnit(row),
        // The master's pack quantity is only a fallback for files that carry no
        // pack column; the per-row value lives on the offer.
        pack_qty: '1',
        vat_rate: row.vatRate,
      },
    });
  }

  const products: MasterProductRow[] = [];
  for (const batch of chunk(payload, BATCH_SIZE)) {
    const { data, error } = await supabase
      .from('master_products')
      .insert(batch.map((entry) => entry.insert) as never)
      .select('*');
    if (error) throw new Error(`Ne mogu kreirati nove proizvode: ${error.message}`);
    const created = (data ?? []) as MasterProductRow[];
    products.push(...created);
    created.forEach((product, i) => {
      const source = batch[i];
      if (source) byRowNumber.set(source.row.rowNumber, product.id);
    });
  }

  // Rows that normalised onto an already-created product still need a link.
  const byNormalized = new Map(products.map((p) => [p.normalized_name, p.id]));
  for (const row of toCreate) {
    if (byRowNumber.has(row.rowNumber)) continue;
    const id = byNormalized.get(row.normalizedName);
    if (id) byRowNumber.set(row.rowNumber, id);
  }

  return { products, byRowNumber, limitMessage };
}

/**
 * Insert new supplier products and refresh the ones this supplier already has.
 *
 * Identity is (supplier, normalized SKU) when a SKU exists, otherwise
 * (supplier, normalized name) — matching the partial unique indexes in 0001.
 */
async function upsertSupplierProducts(
  supabase: Db,
  params: {
    orgId: string;
    supplierId: string;
    importId: string;
    rows: readonly NormalizedRow[];
    matches: Map<number, MatchResult>;
  },
): Promise<Map<number, string>> {
  const { orgId, supplierId, importId, rows, matches } = params;
  const result = new Map<number, string>();
  if (rows.length === 0) return result;

  const { data: existingRows, error } = await supabase
    .from('supplier_products')
    .select('id, supplier_sku_norm, normalized_name, match_status')
    .eq('supplier_id', supplierId);
  if (error) throw new Error(`Ne mogu učitati artikle dobavljača: ${error.message}`);

  const bySku = new Map<string, { id: string; status: MatchStatusDb }>();
  const byName = new Map<string, { id: string; status: MatchStatusDb }>();
  for (const row of existingRows ?? []) {
    const entry = { id: row.id, status: row.match_status };
    if (row.supplier_sku_norm) bySku.set(row.supplier_sku_norm, entry);
    else byName.set(row.normalized_name, entry);
  }

  const inserts: Record<string, unknown>[] = [];
  const insertRowNumbers: number[] = [];
  const updates: Record<string, unknown>[] = [];

  for (const row of rows) {
    const match = matches.get(row.rowNumber);
    const existing = row.supplierSkuNorm ? bySku.get(row.supplierSkuNorm) : byName.get(row.normalizedName);

    // A human decision is sticky: once confirmed or rejected, a fresh import
    // must not silently re-point the product at a new guess.
    const humanDecided = existing?.status === 'confirmed' || existing?.status === 'rejected';

    const matchFields = humanDecided
      ? {}
      : {
          master_product_id: match?.best?.masterProductId ?? null,
          match_status: STATUS_TO_DB[match?.status ?? 'unmatched'],
          match_method: (match?.best?.method ?? 'none') as MatchMethodDb,
          match_confidence: match?.best?.confidence ?? null,
          match_reasons: (match?.best?.reasons ?? []) as unknown as Json,
          match_conflicts: (match?.best?.conflicts ?? []) as unknown as Json,
          match_alternatives: (match?.alternatives ?? []) as unknown as Json,
        };

    const common = {
      org_id: orgId,
      supplier_id: supplierId,
      supplier_sku: row.supplierSku,
      supplier_sku_norm: row.supplierSkuNorm,
      original_name: row.originalName,
      normalized_name: row.normalizedName,
      brand: row.brand,
      mpn: row.mpn,
      mpn_norm: row.mpnNorm,
      ean: row.ean,
      category: row.category,
      source_unit: row.sourceUnit,
      pack_qty: row.packQty,
      last_seen_import: importId,
      ...matchFields,
    };

    if (existing) {
      updates.push({ id: existing.id, ...common });
      result.set(row.rowNumber, existing.id);
    } else {
      inserts.push({ ...common, first_seen_import: importId });
      insertRowNumbers.push(row.rowNumber);
    }
  }

  let insertCursor = 0;
  for (const batch of chunk(inserts, BATCH_SIZE)) {
    const { data, error: insertError } = await supabase
      .from('supplier_products')
      .insert(batch as never)
      .select('id');
    if (insertError) throw new Error(`Ne mogu spremiti artikle dobavljača: ${insertError.message}`);
    (data ?? []).forEach((created, i) => {
      const rowNumber = insertRowNumbers[insertCursor + i];
      if (rowNumber !== undefined) result.set(rowNumber, created.id);
    });
    insertCursor += batch.length;
  }

  // Existing rows carry their primary key, so a plain upsert updates in bulk.
  for (const batch of chunk(updates, BATCH_SIZE)) {
    const { error: updateError } = await supabase.from('supplier_products').upsert(batch as never);
    if (updateError) throw new Error(`Ne mogu ažurirati artikle dobavljača: ${updateError.message}`);
  }

  return result;
}

async function persistOffers(
  supabase: Db,
  params: {
    orgId: string;
    supplierId: string;
    importId: string;
    supplierDefaults: SupplierDefaults;
    orgSettings: OrgSettings;
    rows: readonly NormalizedRow[];
    matches: Map<number, MatchResult>;
    supplierProductIds: Map<number, string>;
    productById: Map<string, MasterProductRow>;
    validFrom: string | null;
  },
): Promise<{ offerCount: number; priceChanges: number; warnings: string[] }> {
  const { orgId, supplierId, importId, orgSettings, rows, matches, supplierProductIds, productById, validFrom } =
    params;
  const warnings: string[] = [];

  const productIds = [...supplierProductIds.values()];
  if (productIds.length === 0) return { offerCount: 0, priceChanges: 0, warnings };

  // Previous current costs, needed to write price history.
  const previousCost = new Map<string, string>();
  for (const batch of chunk(productIds, BATCH_SIZE)) {
    const { data, error } = await supabase
      .from('supplier_offers')
      .select('supplier_product_id, effective_unit_cost')
      .in('supplier_product_id', batch)
      .eq('is_current', true);
    if (error) throw new Error(`Ne mogu učitati prethodne cijene: ${error.message}`);
    for (const row of data ?? []) previousCost.set(row.supplier_product_id, row.effective_unit_cost);
  }

  // Retire the previous snapshots before inserting the new ones, so the partial
  // unique index on (supplier_product_id) where is_current never trips.
  for (const batch of chunk(productIds, BATCH_SIZE)) {
    const { error } = await supabase
      .from('supplier_offers')
      .update({ is_current: false })
      .in('supplier_product_id', batch)
      .eq('is_current', true);
    if (error) throw new Error(`Ne mogu arhivirati prethodne cijene: ${error.message}`);
  }

  const importedAt = new Date().toISOString();
  const offers: Record<string, unknown>[] = [];
  const history: Record<string, unknown>[] = [];

  for (const row of rows) {
    const supplierProductId = supplierProductIds.get(row.rowNumber);
    if (!supplierProductId) continue;

    const match = matches.get(row.rowNumber);
    const masterId = match?.best?.masterProductId ?? null;
    const master = masterId ? productById.get(masterId) : undefined;

    // With a matched master we express the cost per ITS base unit; without one
    // the supplier's own unit is the best available frame of reference.
    const baseUnit = master?.base_unit ?? row.sourceUnit;
    const packQty = row.packQtyStated ? row.packQty : (master?.pack_qty ?? row.packQty);

    let effectiveNet: string;
    let effectiveGross: string;
    let breakdownSteps: Json;
    try {
      const breakdown = calculateEffectiveUnitCost({
        sourcePrice: row.netUnitPrice,
        priceIncludesVat: false,
        vatRate: row.vatRate,
        discountPct: row.discountPct,
        additionalCostPct: row.additionalCostPct,
        additionalCostAbs: row.additionalCostAbs,
        currency: row.currency,
        baseCurrency: orgSettings.baseCurrency,
        exchangeRate: row.exchangeRate,
        sourceUnit: row.sourceUnit,
        baseUnit,
        packQty,
      });
      effectiveNet = breakdown.effectiveNetUnitCost.toString();
      effectiveGross = breakdown.effectiveGrossUnitCost.toString();
      breakdownSteps = breakdown.steps as unknown as Json;
      if (breakdown.warnings.length > 0 && warnings.length < 5) {
        warnings.push(`Red ${row.rowNumber}: ${breakdown.warnings.map((w) => w.message).join(' ')}`);
      }
    } catch {
      // The row already passed validation once; a failure here can only come
      // from the master's unit being incompatible. Fall back to the supplier's
      // own frame rather than dropping a priced row on the floor.
      effectiveNet = row.effectiveNetUnitCost;
      effectiveGross = row.effectiveGrossUnitCost;
      breakdownSteps = row.costBreakdown.steps as unknown as Json;
      if (warnings.length < 5) {
        warnings.push(
          `Red ${row.rowNumber}: jedinica "${row.sourceUnit}" nije uporediva sa osnovnom jedinicom "${baseUnit}" — cijena je zadržana u jedinici dobavljača.`,
        );
      }
    }

    offers.push({
      org_id: orgId,
      supplier_id: supplierId,
      supplier_product_id: supplierProductId,
      master_product_id: masterId,
      import_id: importId,
      source_unit: row.sourceUnit,
      base_unit: baseUnit,
      pack_qty: packQty,
      net_unit_price: row.netUnitPrice,
      gross_unit_price: row.grossUnitPrice,
      vat_rate: row.vatRate,
      discount_pct: row.discountPct,
      additional_cost_pct: row.additionalCostPct,
      additional_cost_abs: row.additionalCostAbs,
      currency: row.currency,
      exchange_rate: row.exchangeRate,
      effective_unit_cost: effectiveNet,
      effective_gross_unit_cost: effectiveGross,
      cost_breakdown: breakdownSteps,
      stock_qty: row.stockQty,
      valid_from: row.validFrom ?? validFrom,
      imported_at: importedAt,
      is_current: true,
    });

    const previous = previousCost.get(supplierProductId);
    if (previous !== undefined && !dec(previous).equals(dec(effectiveNet))) {
      const change = percentChange(previous, effectiveNet);
      history.push({
        org_id: orgId,
        supplier_id: supplierId,
        supplier_product_id: supplierProductId,
        master_product_id: masterId,
        import_id: importId,
        previous_cost: previous,
        new_cost: effectiveNet,
        change_pct: change ? change.toDecimalPlaces(4).toString() : null,
        currency: orgSettings.baseCurrency,
      });
    } else if (previous === undefined) {
      history.push({
        org_id: orgId,
        supplier_id: supplierId,
        supplier_product_id: supplierProductId,
        master_product_id: masterId,
        import_id: importId,
        previous_cost: null,
        new_cost: effectiveNet,
        change_pct: null,
        currency: orgSettings.baseCurrency,
      });
    }
  }

  for (const batch of chunk(offers, BATCH_SIZE)) {
    const { error } = await supabase.from('supplier_offers').insert(batch as never);
    if (error) throw new Error(`Ne mogu spremiti cijene: ${error.message}`);
  }
  for (const batch of chunk(history, BATCH_SIZE)) {
    const { error } = await supabase.from('price_history').insert(batch as never);
    if (error) throw new Error(`Ne mogu spremiti istoriju cijena: ${error.message}`);
  }

  return {
    offerCount: offers.length,
    priceChanges: history.filter((h) => h.previous_cost !== null).length,
    warnings,
  };
}

async function persistRejectedRows(
  supabase: Db,
  orgId: string,
  importId: string,
  rejected: readonly RejectedRow[],
  duplicates: readonly RejectedRow[],
): Promise<void> {
  const payload = [
    ...rejected.map((row) => ({
      org_id: orgId,
      import_id: importId,
      row_number: row.rowNumber,
      outcome: 'rejected' as const,
      raw_values: row.raw.map((cell) => (cell instanceof Date ? cell.toISOString() : cell)) as unknown as Json,
      issues: row.issues as unknown as Json,
    })),
    ...duplicates.map((row) => ({
      org_id: orgId,
      import_id: importId,
      row_number: row.rowNumber,
      outcome: 'duplicate' as const,
      raw_values: row.raw.map((cell) => (cell instanceof Date ? cell.toISOString() : cell)) as unknown as Json,
      issues: row.issues as unknown as Json,
    })),
  ];

  for (const batch of chunk(payload, BATCH_SIZE)) {
    const { error } = await supabase.from('import_rows').insert(batch as never);
    if (error) throw new Error(`Ne mogu spremiti izvještaj o odbijenim redovima: ${error.message}`);
  }
}

export { normalizeProductName };
