/**
 * Demo seed.
 *
 *   npm run seed
 *
 * Creates a demo user, an organisation, three suppliers, a master catalogue and
 * two rounds of supplier price lists, so the whole application is populated
 * without clicking through the UI.
 *
 * Uses the SERVICE ROLE key, which bypasses RLS. It is a development tool —
 * never run it against a production project, and never ship the key anywhere
 * near the browser.
 *
 * Safe to re-run: it deletes and recreates the demo organisation each time.
 */
import { createClient } from '@supabase/supabase-js';
import { calculateEffectiveUnitCost } from '../src/lib/cost';
import { dec, parseDecimal, percentChange } from '../src/lib/money';
import { normalizeIdentifier, normalizeProductName } from '../src/lib/normalize';
import type { Database, Json } from '../src/lib/database.types';
import {
  SAMPLE_PRODUCTS,
  SUPPLIERS,
  SUPPLIER_C_UPDATED_ROWS,
  type SampleRow,
} from './sample-data';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const EMAIL = process.env.SEED_EMAIL ?? 'demo@cjeniksync.ba';
const PASSWORD = process.env.SEED_PASSWORD ?? 'DemoLozinka123!';
const ORG_NAME = process.env.SEED_ORG_NAME ?? 'Demo Instalacije d.o.o.';
const BASE_CURRENCY = 'BAM';
const EUR_RATE = '1.95583';

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error(`
Nedostaju varijable okruženja.

Potrebno je u .env.local postaviti:
  NEXT_PUBLIC_SUPABASE_URL
  SUPABASE_SERVICE_ROLE_KEY

Zatim pokrenite:  npm run seed
`);
  process.exit(1);
}

const db = createClient<Database>(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

function log(message: string): void {
  console.log(`  ${message}`);
}

/** Ensure the demo auth user exists and return its id. */
async function ensureUser(): Promise<string> {
  const { data: list, error: listError } = await db.auth.admin.listUsers({ page: 1, perPage: 1000 });
  if (listError) throw new Error(`Ne mogu pročitati korisnike: ${listError.message}`);

  const existing = list.users.find((user) => user.email?.toLowerCase() === EMAIL.toLowerCase());
  if (existing) {
    log(`korisnik ${EMAIL} već postoji`);
    return existing.id;
  }

  const { data, error } = await db.auth.admin.createUser({
    email: EMAIL,
    password: PASSWORD,
    email_confirm: true,
    user_metadata: { full_name: 'Demo Korisnik' },
  });
  if (error || !data.user) throw new Error(`Ne mogu kreirati korisnika: ${error?.message}`);
  log(`kreiran korisnik ${EMAIL}`);
  return data.user.id;
}

async function resetOrganization(userId: string): Promise<string> {
  const { data: existing } = await db.from('organizations').select('id').eq('name', ORG_NAME);
  for (const org of existing ?? []) {
    await db.from('organizations').delete().eq('id', org.id);
    log('obrisana prethodna demo organizacija');
  }

  const { data: org, error } = await db
    .from('organizations')
    .insert({
      name: ORG_NAME,
      base_currency: BASE_CURRENCY,
      created_by: userId,
      plan: 'business',
      default_vat_rate: '17',
      default_target_margin: '25',
    })
    .select('id')
    .single();
  if (error || !org) throw new Error(`Ne mogu kreirati organizaciju: ${error?.message}`);

  const { error: memberError } = await db
    .from('memberships')
    .insert({ org_id: org.id, user_id: userId, role: 'owner' });
  if (memberError) throw new Error(`Ne mogu kreirati članstvo: ${memberError.message}`);

  const { error: rateError } = await db
    .from('exchange_rates')
    .insert({ org_id: org.id, currency: 'EUR', rate: EUR_RATE });
  if (rateError) throw new Error(`Ne mogu kreirati kurs: ${rateError.message}`);

  log(`kreirana organizacija "${ORG_NAME}" (paket Business)`);
  return org.id;
}

async function createSuppliers(orgId: string): Promise<Map<string, string>> {
  const ids = new Map<string, string>();
  for (const supplier of SUPPLIERS) {
    const { data, error } = await db
      .from('suppliers')
      .insert({
        org_id: orgId,
        name: supplier.name,
        contact_email: `prodaja@${supplier.name.split(' ')[0]?.toLowerCase() ?? 'dobavljac'}.ba`,
        ...supplier.defaults,
      })
      .select('id')
      .single();
    if (error || !data) throw new Error(`Ne mogu kreirati dobavljača: ${error?.message}`);
    ids.set(supplier.name, data.id);
  }
  log(`kreirana ${ids.size} dobavljača`);
  return ids;
}

async function createProducts(orgId: string): Promise<Map<string, { id: string; baseUnit: string; vatRate: string }>> {
  const ids = new Map<string, { id: string; baseUnit: string; vatRate: string }>();
  const payload = SAMPLE_PRODUCTS.map((product, index) => ({
    org_id: orgId,
    internal_sku: `ART-${String(index + 1).padStart(4, '0')}`,
    name: product.canonicalName,
    normalized_name: normalizeProductName(product.canonicalName),
    brand: product.brand,
    ean: product.ean,
    category: product.category,
    base_unit: product.baseUnit,
    pack_qty: '1',
    current_sale_price: product.salePriceGross,
    sale_price_includes_vat: true,
    vat_rate: '17',
    min_margin_pct: product.targetMarginPct,
  }));

  const { data, error } = await db.from('master_products').insert(payload).select('id, name, base_unit, vat_rate');
  if (error || !data) throw new Error(`Ne mogu kreirati proizvode: ${error?.message}`);

  data.forEach((row, index) => {
    const key = SAMPLE_PRODUCTS[index]?.key;
    if (key) ids.set(key, { id: row.id, baseUnit: row.base_unit, vatRate: row.vat_rate });
  });
  log(`kreirano ${data.length} proizvoda`);
  return ids;
}

interface SupplierConfig {
  default_currency: string;
  prices_include_vat: boolean;
  default_discount_pct: string;
  additional_cost_pct: string;
  additional_cost_abs: string;
}

/**
 * Import one supplier price list. Mirrors src/server/import-pipeline.ts, using
 * the SAME cost function, so seeded numbers cannot diverge from imported ones.
 */
async function importPriceList(
  orgId: string,
  supplierId: string,
  supplierName: string,
  config: SupplierConfig,
  rows: SampleRow[],
  products: Map<string, { id: string; baseUnit: string; vatRate: string }>,
  filename: string,
  format: 'csv' | 'xlsx',
): Promise<void> {
  const { data: importRecord, error: importError } = await db
    .from('imports')
    .insert({
      org_id: orgId,
      supplier_id: supplierId,
      original_filename: filename,
      file_format: format,
      file_size_bytes: 4096,
      status: 'completed',
      total_rows: rows.length,
      imported_rows: rows.length,
      auto_matched_rows: rows.length,
      completed_at: new Date().toISOString(),
    })
    .select('id')
    .single();
  if (importError || !importRecord) throw new Error(`Ne mogu kreirati uvoz: ${importError?.message}`);

  // Retire the previous snapshots for this supplier before writing new ones.
  const { data: existingProducts } = await db
    .from('supplier_products')
    .select('id, supplier_sku_norm')
    .eq('supplier_id', supplierId);
  const existingBySku = new Map((existingProducts ?? []).map((p) => [p.supplier_sku_norm ?? '', p.id]));

  if (existingProducts && existingProducts.length > 0) {
    await db
      .from('supplier_offers')
      .update({ is_current: false })
      .in('supplier_product_id', existingProducts.map((p) => p.id))
      .eq('is_current', true);
  }

  const seenSkus = new Set<string>();

  for (const row of rows) {
    const skuNorm = normalizeIdentifier(row.sku);
    if (seenSkus.has(skuNorm)) continue; // the deliberate duplicate in supplier C
    seenSkus.add(skuNorm);

    const product = products.get(row.productKey);
    if (!product) continue;

    let supplierProductId = existingBySku.get(skuNorm);
    if (!supplierProductId) {
      const { data: created, error } = await db
        .from('supplier_products')
        .insert({
          org_id: orgId,
          supplier_id: supplierId,
          supplier_sku: row.sku,
          supplier_sku_norm: skuNorm,
          original_name: row.name,
          normalized_name: normalizeProductName(row.name),
          brand: row.brand || null,
          ean: row.ean || null,
          category: row.category,
          source_unit: row.unit,
          pack_qty: row.packQty || '1',
          master_product_id: product.id,
          match_status: 'confirmed',
          match_method: 'manual',
          match_confidence: '1',
          first_seen_import: importRecord.id,
          last_seen_import: importRecord.id,
          match_reasons: [
            { code: 'seed', label: 'Demo podaci', detail: 'Poklapanje je postavljeno seed skriptom.' },
          ],
        })
        .select('id')
        .single();
      if (error || !created) throw new Error(`Ne mogu kreirati artikal dobavljača: ${error?.message}`);
      supplierProductId = created.id;
    } else {
      await db
        .from('supplier_products')
        .update({ last_seen_import: importRecord.id, original_name: row.name })
        .eq('id', supplierProductId);
    }

    const price = parseDecimal(row.price);
    if (price === null) continue;
    const vatRate = row.vat;
    const discount = row.discount || config.default_discount_pct;
    const currency = row.currency;
    const exchangeRate = currency === BASE_CURRENCY ? '1' : EUR_RATE;
    const packQty = row.packQty === '' ? '1' : row.packQty;

    const breakdown = calculateEffectiveUnitCost({
      sourcePrice: price,
      priceIncludesVat: config.prices_include_vat,
      vatRate,
      discountPct: discount,
      additionalCostPct: config.additional_cost_pct,
      additionalCostAbs: config.additional_cost_abs,
      currency,
      baseCurrency: BASE_CURRENCY,
      exchangeRate,
      sourceUnit: row.unit,
      baseUnit: product.baseUnit,
      packQty,
    });

    const vatDivisor = dec(1).plus(dec(vatRate).div(100));
    const netUnitPrice = config.prices_include_vat ? price.div(vatDivisor) : price;

    // Record the previous cost so the price-history screens have real content.
    const { data: previous } = await db
      .from('supplier_offers')
      .select('effective_unit_cost')
      .eq('supplier_product_id', supplierProductId)
      .order('imported_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    const { error: offerError } = await db.from('supplier_offers').insert({
      org_id: orgId,
      supplier_id: supplierId,
      supplier_product_id: supplierProductId,
      master_product_id: product.id,
      import_id: importRecord.id,
      source_unit: row.unit,
      base_unit: product.baseUnit,
      pack_qty: packQty,
      net_unit_price: netUnitPrice.toDecimalPlaces(6).toString(),
      gross_unit_price: (config.prices_include_vat ? price : price.times(vatDivisor)).toDecimalPlaces(6).toString(),
      vat_rate: vatRate,
      discount_pct: discount,
      additional_cost_pct: config.additional_cost_pct,
      additional_cost_abs: config.additional_cost_abs,
      currency,
      exchange_rate: exchangeRate,
      effective_unit_cost: breakdown.effectiveNetUnitCost.toString(),
      effective_gross_unit_cost: breakdown.effectiveGrossUnitCost.toString(),
      cost_breakdown: breakdown.steps as unknown as Json,
      stock_qty: row.stock || null,
      is_current: true,
    });
    if (offerError) throw new Error(`Ne mogu kreirati ponudu: ${offerError.message}`);

    const previousCost = previous?.effective_unit_cost ?? null;
    const change = previousCost ? percentChange(previousCost, breakdown.effectiveNetUnitCost) : null;
    await db.from('price_history').insert({
      org_id: orgId,
      supplier_id: supplierId,
      supplier_product_id: supplierProductId,
      master_product_id: product.id,
      import_id: importRecord.id,
      previous_cost: previousCost,
      new_cost: breakdown.effectiveNetUnitCost.toString(),
      change_pct: change ? change.toDecimalPlaces(4).toString() : null,
      currency: BASE_CURRENCY,
    });
  }

  log(`uvezen cjenovnik: ${supplierName} (${rows.length} redova)`);
}

async function main(): Promise<void> {
  console.log('\nCjenikSync — punjenje demo podacima\n');

  const userId = await ensureUser();
  const orgId = await resetOrganization(userId);
  const supplierIds = await createSuppliers(orgId);
  const products = await createProducts(orgId);

  for (const supplier of SUPPLIERS) {
    const supplierId = supplierIds.get(supplier.name);
    if (!supplierId) continue;
    await importPriceList(
      orgId,
      supplierId,
      supplier.name,
      supplier.defaults,
      supplier.rows,
      products,
      supplier.file,
      supplier.format,
    );
  }

  // A second round for supplier C, so price history and change alerts are real.
  const balkanId = supplierIds.get('Balkan Instalacije');
  const balkan = SUPPLIERS.find((s) => s.name === 'Balkan Instalacije');
  if (balkanId && balkan) {
    await importPriceList(
      orgId,
      balkanId,
      'Balkan Instalacije (novi cjenovnik)',
      balkan.defaults,
      SUPPLIER_C_UPDATED_ROWS,
      products,
      'dobavljac-c-balkan-NOVI.xlsx',
      'xlsx',
    );
  }

  // One product deliberately left in the review queue so the screen is not empty.
  const { data: reviewCandidate } = await db
    .from('supplier_products')
    .select('id')
    .eq('org_id', orgId)
    .limit(1)
    .maybeSingle();
  if (reviewCandidate) {
    await db
      .from('supplier_products')
      .update({
        match_status: 'needs_review',
        match_confidence: '0.71',
        match_method: 'fuzzy',
        match_reasons: [
          { code: 'name_similarity', label: 'Sličnost naziva', detail: '71 % — provjerite ručno' },
        ],
        match_conflicts: [
          { code: 'measure_mismatch', label: 'Različita mjera u nazivu', detail: 'demo primjer za red pregleda' },
        ],
      })
      .eq('id', reviewCandidate.id);
    log('jedna stavka ostavljena u redu za pregled (demo)');
  }

  console.log(`
Gotovo.

  Prijava:  ${EMAIL}
  Lozinka:  ${PASSWORD}

Pokrenite aplikaciju sa "npm run dev" i otvorite http://localhost:3000
`);
}

main().catch((error: unknown) => {
  console.error('\nSeed nije uspio:', error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
