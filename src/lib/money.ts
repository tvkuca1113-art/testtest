/**
 * Decimal-safe money helpers.
 *
 * WHY decimal.js (and not native numbers / big.js / dinero.js):
 *  - Native JS numbers are binary floating point: 0.1 + 0.2 !== 0.3. Unacceptable
 *    for purchase prices, VAT and margins.
 *  - dinero.js models money as integer minor units (2 decimals). CjenikSync needs
 *    *unit* prices with more precision than 2 decimals (e.g. price per metre of a
 *    4 m pipe sold per piece => 3-6 decimals), so a 2-decimal integer model is a
 *    poor fit.
 *  - big.js is smaller but lacks configurable rounding modes / precision controls
 *    and helpers we rely on.
 *  - decimal.js gives arbitrary-precision decimal arithmetic, explicit rounding
 *    modes, is dependency-free, small, and runs unchanged in Node and the browser.
 *
 * ROUNDING POLICY
 *  - All intermediate arithmetic keeps full precision.
 *  - Unit costs are stored/compared at UNIT_SCALE (6 dp) — enough to keep
 *    per-metre / per-piece conversions exact for realistic catalogues.
 *  - Amounts shown to the user or written to a purchase order are rounded to
 *    MONEY_SCALE (2 dp) with ROUND_HALF_UP (commercial rounding, matches how
 *    invoices are rounded in the region).
 */
import Decimal from 'decimal.js';

Decimal.set({ precision: 34, rounding: Decimal.ROUND_HALF_UP, toExpNeg: -19, toExpPos: 21 });

export { Decimal };

/** Decimal places kept for unit costs (price per single base unit). */
export const UNIT_SCALE = 6;
/** Decimal places for user-facing money amounts and order totals. */
export const MONEY_SCALE = 2;
/** Decimal places for percentages (margins, deltas). */
export const PERCENT_SCALE = 2;

export type DecimalInput = Decimal | number | string;

/**
 * Parse a value coming from a spreadsheet cell into a Decimal.
 *
 * Handles the messy regional formats found in supplier price lists:
 *   "1.234,56"  -> 1234.56   (dot thousands, comma decimal)
 *   "1,234.56"  -> 1234.56   (comma thousands, dot decimal)
 *   "1 234,56"  -> 1234.56   (space/nbsp thousands)
 *   "12,50 KM"  -> 12.50     (trailing currency text)
 *   "-5,5"      -> -5.5
 *   "(5,5)"     -> -5.5      (accounting negative)
 *   ""/null     -> null
 *
 * Returns null when the value cannot be interpreted as a number — callers must
 * treat null as a validation error rather than silently substituting 0.
 */
export function parseDecimal(raw: unknown): Decimal | null {
  if (raw === null || raw === undefined) return null;
  if (raw instanceof Decimal) return raw.isFinite() ? raw : null;
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? new Decimal(raw) : null;
  }
  if (typeof raw === 'boolean') return null;

  let s = String(raw).trim();
  if (s === '') return null;

  // Accounting negatives: (1.234,56)
  let negative = false;
  if (/^\(.*\)$/.test(s)) {
    negative = true;
    s = s.slice(1, -1).trim();
  }

  // Drop currency symbols / letters / everything that is not part of a number.
  s = s.replace(/[\s\u00A0\u202F']/g, '');
  s = s.replace(/[^0-9.,+-]/g, '');
  if (s === '') return null;

  if (s.startsWith('-')) {
    negative = !negative;
    s = s.slice(1);
  } else if (s.startsWith('+')) {
    s = s.slice(1);
  }
  // A minus that survived in the middle (e.g. "1-2") is not a number we trust.
  if (s.includes('-') || s.includes('+')) return null;

  const lastComma = s.lastIndexOf(',');
  const lastDot = s.lastIndexOf('.');

  if (lastComma !== -1 && lastDot !== -1) {
    // Both separators present: the right-most one is the decimal separator.
    if (lastComma > lastDot) {
      s = s.replace(/\./g, '').replace(',', '.');
    } else {
      s = s.replace(/,/g, '');
    }
  } else if (lastComma !== -1) {
    const commaCount = (s.match(/,/g) ?? []).length;
    // A single comma is ambiguous ("1,234"). Supplier price lists in the region
    // use comma as the DECIMAL separator far more often than as a thousands
    // separator, so a lone comma is decimal; several commas ("1,234,567") are
    // unambiguously thousands separators.
    if (commaCount > 1) {
      s = s.replace(/,/g, '');
    } else {
      s = s.replace(',', '.');
    }
  } else if (lastDot !== -1) {
    const dotCount = (s.match(/\./g) ?? []).length;
    if (dotCount > 1) {
      // "1.234.567" -> thousands separators
      s = s.replace(/\./g, '');
    }
  }

  if (!/^\d*\.?\d*$/.test(s) || s === '' || s === '.') return null;

  let d: Decimal;
  try {
    d = new Decimal(s);
  } catch {
    return null;
  }
  if (!d.isFinite()) return null;
  return negative ? d.neg() : d;
}

export function dec(value: DecimalInput): Decimal {
  return value instanceof Decimal ? value : new Decimal(value);
}

/** Round to money scale (2 dp, half-up) and return a Decimal. */
export function roundMoney(value: DecimalInput): Decimal {
  return dec(value).toDecimalPlaces(MONEY_SCALE, Decimal.ROUND_HALF_UP);
}

/** Round to unit scale (6 dp, half-up) and return a Decimal. */
export function roundUnit(value: DecimalInput): Decimal {
  return dec(value).toDecimalPlaces(UNIT_SCALE, Decimal.ROUND_HALF_UP);
}

export function roundPercent(value: DecimalInput): Decimal {
  return dec(value).toDecimalPlaces(PERCENT_SCALE, Decimal.ROUND_HALF_UP);
}

/** Fixed-string form for persistence into a NUMERIC column. */
export function toMoneyString(value: DecimalInput): string {
  return roundMoney(value).toFixed(MONEY_SCALE);
}

export function toUnitString(value: DecimalInput): string {
  return roundUnit(value).toFixed(UNIT_SCALE);
}

/**
 * Format for display in the Bosnian locale: 1234.5 -> "1.234,50".
 * Purely presentational — never feed the result back into arithmetic.
 */
export function formatMoney(value: DecimalInput, currency?: string, scale = MONEY_SCALE): string {
  const d = dec(value).toDecimalPlaces(scale, Decimal.ROUND_HALF_UP);
  const negative = d.isNegative();
  const [intPart = '0', fracPart = ''] = d.abs().toFixed(scale).split('.');
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const body = fracPart ? `${grouped},${fracPart}` : grouped;
  const signed = negative ? `-${body}` : body;
  return currency ? `${signed} ${currency}` : signed;
}

export function formatPercent(value: DecimalInput, scale = PERCENT_SCALE): string {
  return `${formatMoney(value, undefined, scale)} %`;
}

/** Percentage change from `from` to `to`. Returns null when `from` is zero. */
export function percentChange(from: DecimalInput, to: DecimalInput): Decimal | null {
  const f = dec(from);
  if (f.isZero()) return null;
  return dec(to).minus(f).div(f).times(100);
}

export const ZERO = new Decimal(0);
export const ONE = new Decimal(1);
export const HUNDRED = new Decimal(100);
