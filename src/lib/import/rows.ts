/**
 * Row validation + normalization: turns raw spreadsheet cells into typed,
 * checked supplier offers. Every rejected row keeps its original data and a
 * Bosnian reason so the user can download and fix them.
 */
import { calculateEffectiveUnitCost, type CostBreakdown, CostCalculationError } from '../cost';
import { Decimal, dec, parseDecimal } from '../money';
import { extractAttributes, normalizeEan, normalizeIdentifier, normalizeProductName } from '../normalize';
import { normalizeUnit, unitDimension } from '../units';
import type { StandardField } from './fields';
import type { RawCell } from './parse';

export type ColumnMapping = Partial<Record<StandardField, number>>;

export interface SupplierDefaults {
  /** Used when the file has no unit column. */
  defaultUnit: string;
  /** Used when the file has no currency column. */
  defaultCurrency: string;
  /** Used when the file has no VAT column. */
  defaultVatRate: string;
  /** True when the file's price column is VAT-inclusive and no gross column exists. */
  pricesIncludeVat: boolean;
  /** Blanket rebate applied to every row unless the file states one. */
  defaultDiscountPct: string;
  /** Transport uplift percentage applied to every row. */
  additionalCostPct: string;
  /** Absolute transport cost per priced item, supplier currency. */
  additionalCostAbs: string;
  /** Noise prefixes stripped from names, e.g. ["AKCIJA", "NOVO"]. */
  stripPrefixes: string[];
}

export const DEFAULT_SUPPLIER_DEFAULTS: SupplierDefaults = {
  defaultUnit: 'kom',
  defaultCurrency: 'BAM',
  defaultVatRate: '17',
  pricesIncludeVat: false,
  defaultDiscountPct: '0',
  additionalCostPct: '0',
  additionalCostAbs: '0',
  stripPrefixes: [],
};

export interface OrgSettings {
  baseCurrency: string;
  /** currency code -> base-currency units per 1 unit of that currency. */
  exchangeRates: Record<string, string>;
}

export interface RowIssue {
  code:
    | 'missing_name'
    | 'missing_price'
    | 'invalid_price'
    | 'invalid_vat'
    | 'invalid_discount'
    | 'invalid_pack_qty'
    | 'unknown_currency'
    | 'unknown_unit'
    | 'missing_exchange_rate'
    | 'invalid_date'
    | 'duplicate_in_file'
    | 'calculation_failed';
  message: string;
  field?: StandardField;
}

export interface NormalizedRow {
  /** 1-based row number in the source file, header row excluded. */
  rowNumber: number;
  supplierSku: string | null;
  supplierSkuNorm: string | null;
  originalName: string;
  normalizedName: string;
  brand: string | null;
  ean: string | null;
  mpn: string | null;
  mpnNorm: string | null;
  category: string | null;
  sourceUnit: string;
  packQty: string;
  /**
   * True when the source file actually carried a pack-quantity value for this
   * row. A stated "1" is a fact; an absent column is not, and only the latter
   * may fall back to the master product's default pack quantity.
   */
  packQtyStated: boolean;
  netUnitPrice: string;
  grossUnitPrice: string;
  vatRate: string;
  discountPct: string;
  additionalCostPct: string;
  additionalCostAbs: string;
  currency: string;
  exchangeRate: string;
  effectiveNetUnitCost: string;
  effectiveGrossUnitCost: string;
  costBreakdown: CostBreakdown;
  stockQty: string | null;
  validFrom: string | null;
  warnings: RowIssue[];
}

export interface RejectedRow {
  rowNumber: number;
  raw: RawCell[];
  issues: RowIssue[];
}

export interface ProcessResult {
  rows: NormalizedRow[];
  rejected: RejectedRow[];
  /** Rows dropped because an earlier row had the same supplier SKU. */
  duplicates: RejectedRow[];
}

function cellString(row: readonly RawCell[], index: number | undefined): string | null {
  if (index === undefined) return null;
  const value = row[index];
  if (value === null || value === undefined) return null;
  if (value instanceof Date) return value.toISOString();
  const s = String(value).trim();
  return s === '' ? null : s;
}

/**
 * Parse a date cell. Accepts ISO, dd.mm.yyyy, dd/mm/yyyy and Excel serial dates.
 * Returns an ISO date (yyyy-mm-dd) or null.
 */
export function parseDateCell(value: RawCell): string | null {
  if (value === null || value === undefined) return null;
  if (value instanceof Date) {
    const iso = value.toISOString().slice(0, 10);
    return iso;
  }
  if (typeof value === 'number') {
    // Excel serial: days since 1899-12-30 (accounting for the 1900 leap bug).
    if (value < 1 || value > 60_000) return null;
    const ms = Math.round((value - 25_569) * 86_400_000);
    const date = new Date(ms);
    return Number.isNaN(date.getTime()) ? null : date.toISOString().slice(0, 10);
  }
  const s = String(value).trim();
  if (s === '') return null;
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const dmy = /^(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})$/.exec(s);
  if (dmy) {
    const day = dmy[1]?.padStart(2, '0');
    const month = dmy[2]?.padStart(2, '0');
    let year = dmy[3] ?? '';
    if (year.length === 2) year = `20${year}`;
    if (!day || !month || year.length !== 4) return null;
    const candidate = `${year}-${month}-${day}`;
    return Number.isNaN(new Date(candidate).getTime()) ? null : candidate;
  }
  return null;
}

const KNOWN_CURRENCIES = new Set([
  'BAM', 'KM', 'EUR', 'HRK', 'RSD', 'MKD', 'USD', 'CHF', 'GBP', 'HUF', 'PLN', 'CZK', 'RON', 'BGN',
]);

/** "KM" is how BAM is written on every invoice in Bosnia. */
export function normalizeCurrency(raw: string | null, fallback: string): string {
  if (!raw) return fallback.toUpperCase();
  const code = raw.toUpperCase().replace(/[^A-Z]/g, '');
  if (code === 'KM' || code === 'BAM' || code === 'KONVERTIBILNA') return 'BAM';
  if (code === '') return fallback.toUpperCase();
  return code;
}

export function isKnownCurrency(code: string): boolean {
  return KNOWN_CURRENCIES.has(code);
}

/**
 * Validate and normalize every data row.
 *
 * Design choice: a row that cannot produce a trustworthy effective cost is
 * REJECTED rather than imported with a guessed value. Rejected rows are handed
 * back in full so the UI can offer a "download rejected rows" CSV.
 */
export function processRows(
  sheetRows: readonly RawCell[][],
  mapping: ColumnMapping,
  supplier: SupplierDefaults,
  org: OrgSettings,
): ProcessResult {
  const rows: NormalizedRow[] = [];
  const rejected: RejectedRow[] = [];
  const duplicates: RejectedRow[] = [];
  const seenSkus = new Map<string, number>();

  sheetRows.forEach((raw, i) => {
    const rowNumber = i + 1;
    const issues: RowIssue[] = [];
    const warnings: RowIssue[] = [];

    const originalName = cellString(raw, mapping.name);
    if (!originalName) {
      rejected.push({
        rowNumber,
        raw: [...raw],
        issues: [{ code: 'missing_name', message: 'Red nema naziv proizvoda.', field: 'name' }],
      });
      return;
    }

    /* ── prices ─────────────────────────────────────────────────────────── */
    const netRaw = cellString(raw, mapping.net_price);
    const grossRaw = cellString(raw, mapping.gross_price);
    const netParsed = netRaw === null ? null : parseDecimal(netRaw);
    const grossParsed = grossRaw === null ? null : parseDecimal(grossRaw);

    if (netRaw !== null && netParsed === null) {
      issues.push({ code: 'invalid_price', message: `Neto cijena "${netRaw}" nije broj.`, field: 'net_price' });
    }
    if (grossRaw !== null && grossParsed === null) {
      issues.push({ code: 'invalid_price', message: `Bruto cijena "${grossRaw}" nije broj.`, field: 'gross_price' });
    }

    let sourcePrice: Decimal | null = null;
    let priceIncludesVat = false;
    if (netParsed !== null) {
      sourcePrice = netParsed;
      // A file may map its only price column to net while the supplier is
      // configured as VAT-inclusive; the supplier setting wins in that case.
      priceIncludesVat = grossParsed === null && supplier.pricesIncludeVat;
    } else if (grossParsed !== null) {
      sourcePrice = grossParsed;
      priceIncludesVat = true;
    }

    if (sourcePrice === null && issues.length === 0) {
      issues.push({ code: 'missing_price', message: 'Red nema cijenu.', field: 'net_price' });
    }

    /* ── VAT ────────────────────────────────────────────────────────────── */
    const vatRaw = cellString(raw, mapping.vat_rate);
    let vatRate = parseDecimal(vatRaw ?? supplier.defaultVatRate);
    if (vatRaw !== null && vatRate === null) {
      issues.push({ code: 'invalid_vat', message: `Stopa PDV-a "${vatRaw}" nije broj.`, field: 'vat_rate' });
    }
    if (vatRate === null) vatRate = dec(supplier.defaultVatRate);
    // Files write VAT both as "17" and "0.17".
    if (vatRate.greaterThan(0) && vatRate.lessThan(1)) {
      vatRate = vatRate.times(100);
      warnings.push({
        code: 'invalid_vat',
        message: `Stopa PDV-a je zapisana kao udio (${vatRaw ?? ''}) i protumačena kao ${vatRate.toString()} %.`,
        field: 'vat_rate',
      });
    }
    if (vatRate.isNegative() || vatRate.greaterThan(100)) {
      issues.push({
        code: 'invalid_vat',
        message: `Stopa PDV-a ${vatRate.toString()} % nije u opsegu 0–100.`,
        field: 'vat_rate',
      });
    }

    /* ── discount ───────────────────────────────────────────────────────── */
    const discountRaw = cellString(raw, mapping.discount_pct);
    let discountPct = parseDecimal(discountRaw ?? supplier.defaultDiscountPct);
    if (discountRaw !== null && discountPct === null) {
      issues.push({ code: 'invalid_discount', message: `Rabat "${discountRaw}" nije broj.`, field: 'discount_pct' });
    }
    if (discountPct === null) discountPct = dec(supplier.defaultDiscountPct);
    if (discountPct.greaterThan(0) && discountPct.lessThan(1) && discountRaw !== null && discountRaw.includes('.')) {
      // "0.12" in a rabat column means 12 %.
      discountPct = discountPct.times(100);
    }
    if (discountPct.isNegative() || discountPct.greaterThanOrEqualTo(100)) {
      issues.push({
        code: 'invalid_discount',
        message: `Rabat ${discountPct.toString()} % mora biti između 0 i 99,99.`,
        field: 'discount_pct',
      });
    }

    /* ── unit + packaging ───────────────────────────────────────────────── */
    const unitRaw = cellString(raw, mapping.unit);
    let sourceUnit = normalizeUnit(unitRaw);
    if (unitRaw !== null && sourceUnit === null) {
      warnings.push({
        code: 'unknown_unit',
        message: `Jedinica mjere "${unitRaw}" nije prepoznata — korištena je zadana (${supplier.defaultUnit}).`,
        field: 'unit',
      });
    }
    if (sourceUnit === null) sourceUnit = normalizeUnit(supplier.defaultUnit) ?? 'kom';

    const packRaw = cellString(raw, mapping.pack_qty);
    const packQtyStated = packRaw !== null;
    let packQty = packRaw === null ? dec(1) : parseDecimal(packRaw);
    if (packRaw !== null && packQty === null) {
      issues.push({
        code: 'invalid_pack_qty',
        message: `Količina u pakovanju "${packRaw}" nije broj.`,
        field: 'pack_qty',
      });
      packQty = dec(1);
    }
    if (packQty === null) packQty = dec(1);
    if (packQty.lessThanOrEqualTo(0)) {
      issues.push({
        code: 'invalid_pack_qty',
        message: `Količina u pakovanju mora biti veća od 0 (dobiveno: ${packQty.toString()}).`,
        field: 'pack_qty',
      });
      packQty = dec(1);
    }

    /* ── currency ───────────────────────────────────────────────────────── */
    const currency = normalizeCurrency(cellString(raw, mapping.currency), supplier.defaultCurrency);
    if (!isKnownCurrency(currency)) {
      issues.push({
        code: 'unknown_currency',
        message: `Valuta "${currency}" nije podržana.`,
        field: 'currency',
      });
    }
    let exchangeRate = dec(1);
    if (currency !== org.baseCurrency) {
      const rate = org.exchangeRates[currency];
      const parsedRate = rate === undefined ? null : parseDecimal(rate);
      if (parsedRate === null || parsedRate.lessThanOrEqualTo(0)) {
        issues.push({
          code: 'missing_exchange_rate',
          message: `Nedostaje kurs ${currency} → ${org.baseCurrency}. Dodajte ga u Postavkama.`,
          field: 'currency',
        });
      } else {
        exchangeRate = parsedRate;
      }
    }

    /* ── remaining optional fields ──────────────────────────────────────── */
    const stockRaw = cellString(raw, mapping.stock);
    const stockParsed = stockRaw === null ? null : parseDecimal(stockRaw);
    const validFromCell = mapping.valid_from === undefined ? null : (raw[mapping.valid_from] ?? null);
    const validFrom = parseDateCell(validFromCell);
    if (validFromCell !== null && validFromCell !== '' && validFrom === null) {
      warnings.push({
        code: 'invalid_date',
        message: `Datum "${String(validFromCell)}" nije prepoznat i zanemaren je.`,
        field: 'valid_from',
      });
    }

    const supplierSku = cellString(raw, mapping.supplier_sku);
    const supplierSkuNorm = supplierSku ? normalizeIdentifier(supplierSku) : null;
    const mpn = cellString(raw, mapping.mpn);
    const eanRaw = cellString(raw, mapping.ean);
    const ean = normalizeEan(eanRaw);

    if (issues.length > 0 || sourcePrice === null) {
      rejected.push({ rowNumber, raw: [...raw], issues });
      return;
    }

    /* ── duplicate detection within the same file ───────────────────────── */
    if (supplierSkuNorm) {
      const firstSeen = seenSkus.get(supplierSkuNorm);
      if (firstSeen !== undefined) {
        duplicates.push({
          rowNumber,
          raw: [...raw],
          issues: [
            {
              code: 'duplicate_in_file',
              message: `Šifra "${supplierSku ?? ''}" se već pojavila u redu ${firstSeen}. Zadržan je prvi red.`,
              field: 'supplier_sku',
            },
          ],
        });
        return;
      }
      seenSkus.set(supplierSkuNorm, rowNumber);
    }

    /* ── deterministic effective cost ───────────────────────────────────── */
    let breakdown: CostBreakdown;
    try {
      breakdown = calculateEffectiveUnitCost({
        sourcePrice,
        priceIncludesVat,
        vatRate,
        discountPct,
        additionalCostPct: supplier.additionalCostPct,
        additionalCostAbs: supplier.additionalCostAbs,
        currency,
        baseCurrency: org.baseCurrency,
        exchangeRate,
        sourceUnit,
        // Before matching we have no master product, so the base unit IS the
        // supplier's unit. Re-computation against the matched master's base unit
        // happens in `recomputeForMaster` once a link exists.
        baseUnit: sourceUnit,
        packQty,
      });
    } catch (error) {
      const message =
        error instanceof CostCalculationError ? error.message : 'Obračun efektivne cijene nije uspio.';
      rejected.push({
        rowNumber,
        raw: [...raw],
        issues: [{ code: 'calculation_failed', message }],
      });
      return;
    }

    for (const warning of breakdown.warnings) {
      warnings.push({ code: 'unknown_unit', message: warning.message });
    }

    const vatDivisor = dec(1).plus(vatRate.div(100));
    const netUnitPrice = priceIncludesVat ? sourcePrice.div(vatDivisor) : sourcePrice;
    const grossUnitPrice = priceIncludesVat ? sourcePrice : sourcePrice.times(vatDivisor);

    rows.push({
      rowNumber,
      supplierSku,
      supplierSkuNorm,
      originalName,
      normalizedName: normalizeProductName(originalName, { stripPrefixes: supplier.stripPrefixes }),
      brand: cellString(raw, mapping.brand),
      ean,
      mpn,
      mpnNorm: mpn ? normalizeIdentifier(mpn) : null,
      category: cellString(raw, mapping.category),
      sourceUnit,
      packQty: packQty.toString(),
      packQtyStated,
      netUnitPrice: netUnitPrice.toDecimalPlaces(6).toString(),
      grossUnitPrice: grossUnitPrice.toDecimalPlaces(6).toString(),
      vatRate: vatRate.toString(),
      discountPct: discountPct.toString(),
      additionalCostPct: supplier.additionalCostPct,
      additionalCostAbs: supplier.additionalCostAbs,
      currency,
      exchangeRate: exchangeRate.toString(),
      effectiveNetUnitCost: breakdown.effectiveNetUnitCost.toString(),
      effectiveGrossUnitCost: breakdown.effectiveGrossUnitCost.toString(),
      costBreakdown: breakdown,
      stockQty: stockParsed ? stockParsed.toString() : null,
      validFrom,
      warnings,
    });
  });

  return { rows, rejected, duplicates };
}

/**
 * Infer the base unit for a master product being created from a supplier row.
 *
 * The motivating case is the one the whole product exists for: a 4 m PPR pipe
 * that supplier A sells "per piece, pack 4" and supplier B sells "per metre".
 * If we created A's master with base unit "kom", the two would never be
 * comparable.
 *
 * The rule is deliberately narrow and explainable: when the row is priced in a
 * COUNT unit, states a pack quantity greater than 1, and the product NAME
 * contains a measure token that matches that quantity exactly (a pack of 4
 * whose name says "4m"), the base unit is the unit from that token. Anything
 * less certain falls back to the supplier's own unit.
 */
export function inferBaseUnit(row: Pick<NormalizedRow, 'sourceUnit' | 'packQty' | 'packQtyStated' | 'normalizedName'>): string {
  const dimension = unitDimension(row.sourceUnit);
  if (dimension !== 'count' && dimension !== 'pack') return row.sourceUnit;
  if (!row.packQtyStated) return row.sourceUnit;

  const packQty = parseDecimal(row.packQty);
  if (packQty === null || packQty.lessThanOrEqualTo(1)) return row.sourceUnit;

  const candidates = new Set<string>();
  for (const measure of extractAttributes(row.normalizedName).measures) {
    const parsed = /^(\d+(?:\.\d+)?)([a-z]+)$/.exec(measure);
    if (!parsed) continue;
    const [, amount, unitToken] = parsed;
    if (amount === undefined || unitToken === undefined) continue;
    const amountDecimal = parseDecimal(amount);
    if (amountDecimal === null || !amountDecimal.equals(packQty)) continue;
    const candidate = normalizeUnit(unitToken);
    // Only accept a real physical unit; "10kom" tells us nothing new.
    if (candidate && unitDimension(candidate) !== 'count' && unitDimension(candidate) !== 'pack') {
      candidates.add(candidate);
    }
  }

  // Exactly one candidate is a confident inference. Several means the name is
  // genuinely ambiguous — "Teflon traka 12mm x 12m" in a pack of 12 could be
  // millimetres or metres — and guessing would silently mis-scale every price.
  // Fall back and let the user set the base unit.
  const [only] = candidates;
  return candidates.size === 1 && only !== undefined ? only : row.sourceUnit;
}

/**
 * Re-run the cost calculation against a matched master product's base unit and
 * package quantity. Called after matching, when we finally know what "one unit"
 * means for this product.
 */
export function recomputeForMaster(
  row: NormalizedRow,
  master: { baseUnit: string; packQty: string },
  org: OrgSettings,
): CostBreakdown {
  // A pack quantity the file actually stated always wins — the same article
  // ships in different pack sizes per supplier. The master's default applies
  // only when the file had no pack-quantity column at all.
  const packQty = row.packQtyStated ? row.packQty : master.packQty;
  return calculateEffectiveUnitCost({
    sourcePrice: row.netUnitPrice,
    priceIncludesVat: false,
    vatRate: row.vatRate,
    discountPct: row.discountPct,
    additionalCostPct: row.additionalCostPct,
    additionalCostAbs: row.additionalCostAbs,
    currency: row.currency,
    baseCurrency: org.baseCurrency,
    exchangeRate: row.exchangeRate,
    sourceUnit: row.sourceUnit,
    baseUnit: master.baseUnit,
    packQty,
  });
}
