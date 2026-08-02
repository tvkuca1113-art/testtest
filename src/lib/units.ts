/**
 * Unit of measure normalization and conversion.
 *
 * Supplier files write the same unit a dozen ways ("kom", "kom.", "KOMAD",
 * "pcs", "ком"). We normalize to a small canonical set and only allow price
 * conversion inside the same physical dimension. Cross-dimension conversion
 * (e.g. piece -> metre) is NOT arithmetic — it needs the package quantity, which
 * is handled separately in the effective-cost calculation.
 */
import { Decimal, dec, type DecimalInput } from './money';

export type Dimension = 'count' | 'pack' | 'length' | 'mass' | 'volume' | 'area' | 'time';

export interface UnitDef {
  /** Canonical code stored in the database. */
  code: string;
  dimension: Dimension;
  /** How many of the dimension's reference unit fit in ONE of this unit. */
  perReference: string;
  /** Human label (Bosnian). */
  label: string;
}

/**
 * Reference unit per dimension: count -> kom, length -> m, mass -> kg,
 * volume -> l, area -> m2, time -> h.
 */
export const UNITS: readonly UnitDef[] = [
  { code: 'kom', dimension: 'count', perReference: '1', label: 'komad' },
  { code: 'par', dimension: 'count', perReference: '2', label: 'par' },
  { code: 'pak', dimension: 'pack', perReference: '1', label: 'pakovanje' },
  { code: 'set', dimension: 'pack', perReference: '1', label: 'set' },

  { code: 'mm', dimension: 'length', perReference: '0.001', label: 'milimetar' },
  { code: 'cm', dimension: 'length', perReference: '0.01', label: 'centimetar' },
  { code: 'dm', dimension: 'length', perReference: '0.1', label: 'decimetar' },
  { code: 'm', dimension: 'length', perReference: '1', label: 'metar' },
  { code: 'km', dimension: 'length', perReference: '1000', label: 'kilometar' },

  { code: 'g', dimension: 'mass', perReference: '0.001', label: 'gram' },
  { code: 'kg', dimension: 'mass', perReference: '1', label: 'kilogram' },
  { code: 't', dimension: 'mass', perReference: '1000', label: 'tona' },

  { code: 'ml', dimension: 'volume', perReference: '0.001', label: 'mililitar' },
  { code: 'l', dimension: 'volume', perReference: '1', label: 'litar' },
  { code: 'm3', dimension: 'volume', perReference: '1000', label: 'kubni metar' },

  { code: 'cm2', dimension: 'area', perReference: '0.0001', label: 'kvadratni centimetar' },
  { code: 'm2', dimension: 'area', perReference: '1', label: 'kvadratni metar' },

  { code: 'h', dimension: 'time', perReference: '1', label: 'sat' },
] as const;

const UNIT_BY_CODE = new Map<string, UnitDef>(UNITS.map((u) => [u.code, u]));

/**
 * Spelling variants seen in BiH/HR/RS/EN supplier files -> canonical code.
 * Keys must already be lowercased and stripped of punctuation.
 */
const UNIT_ALIASES: Record<string, string> = {
  // count
  kom: 'kom', komad: 'kom', komada: 'kom', kmd: 'kom', kos: 'kom', ko: 'kom',
  pc: 'kom', pcs: 'kom', piece: 'kom', pieces: 'kom', ea: 'kom', each: 'kom',
  stk: 'kom', ком: 'kom', комад: 'kom',
  par: 'par', para: 'par', pair: 'par',
  pak: 'pak', pakovanje: 'pak', pakiranje: 'pak', pack: 'pak', pkg: 'pak',
  ambalaza: 'pak', kutija: 'pak', box: 'pak', krt: 'pak', karton: 'pak',
  set: 'set', komplet: 'set', kit: 'set', kpl: 'set',

  // length
  mm: 'mm', milimetar: 'mm', milimetara: 'mm',
  cm: 'cm', centimetar: 'cm', centimetara: 'cm',
  dm: 'dm',
  m: 'm', m1: 'm', met: 'm', metar: 'm', metara: 'm', metr: 'm', mtr: 'm',
  duzni: 'm', duznimetar: 'm', lm: 'm', mtar: 'm', metre: 'm', meter: 'm', meters: 'm',
  km: 'km', kilometar: 'km',

  // mass
  g: 'g', gr: 'g', gram: 'g', grama: 'g',
  kg: 'kg', kilogram: 'kg', kilograma: 'kg', kila: 'kg',
  t: 't', tona: 't', tone: 't', ton: 't',

  // volume
  ml: 'ml', mililitar: 'ml',
  l: 'l', lit: 'l', litar: 'l', litara: 'l', litra: 'l', liter: 'l', litre: 'l',
  m3: 'm3', kubik: 'm3', kubnimetar: 'm3',

  // area
  cm2: 'cm2',
  m2: 'm2', kvadrat: 'm2', kvadratnimetar: 'm2', kvm: 'm2',

  // time
  h: 'h', sat: 'h', sati: 'h', hour: 'h',
};

/** Strip diacritics so "dužni" matches "duzni". */
function stripDiacritics(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
}

/**
 * Turn a raw unit cell into a canonical unit code.
 * Returns null when the value is empty or not recognised — the caller decides
 * whether that is an error or a fallback to the supplier default unit.
 */
export function normalizeUnit(raw: unknown): string | null {
  if (raw === null || raw === undefined) return null;
  const cleaned = stripDiacritics(String(raw))
    .toLowerCase()
    .replace(/[².]/g, (m) => (m === '²' ? '2' : ''))
    .replace(/[^a-z0-9\u0400-\u04ff]/g, '');
  if (cleaned === '') return null;
  const alias = UNIT_ALIASES[cleaned];
  if (alias) return alias;
  if (UNIT_BY_CODE.has(cleaned)) return cleaned;
  return null;
}

export function getUnit(code: string): UnitDef | null {
  return UNIT_BY_CODE.get(code) ?? null;
}

export function unitDimension(code: string): Dimension | null {
  return UNIT_BY_CODE.get(code)?.dimension ?? null;
}

export function unitsCompatible(a: string, b: string): boolean {
  const da = unitDimension(a);
  const db = unitDimension(b);
  return da !== null && da === db;
}

export class UnitConversionError extends Error {
  constructor(
    readonly fromUnit: string,
    readonly toUnit: string,
    message: string,
  ) {
    super(message);
    this.name = 'UnitConversionError';
  }
}

/**
 * How many `to` units fit inside ONE `from` unit.
 * conversionFactor('m', 'cm') === 100  (one metre contains 100 centimetres)
 */
export function conversionFactor(from: string, to: string): Decimal {
  const f = UNIT_BY_CODE.get(from);
  const t = UNIT_BY_CODE.get(to);
  if (!f) throw new UnitConversionError(from, to, `Nepoznata jedinica mjere: ${from}`);
  if (!t) throw new UnitConversionError(from, to, `Nepoznata jedinica mjere: ${to}`);
  if (f.dimension !== t.dimension) {
    throw new UnitConversionError(
      from,
      to,
      `Jedinice "${from}" i "${to}" nisu iste vrste (${f.dimension} vs ${t.dimension}).`,
    );
  }
  return dec(f.perReference).div(dec(t.perReference));
}

/** Convert a quantity expressed in `from` units into `to` units. */
export function convertQuantity(quantity: DecimalInput, from: string, to: string): Decimal {
  return dec(quantity).times(conversionFactor(from, to));
}

/**
 * Convert a PRICE from "per `from` unit" to "per `to` unit".
 * A price of 10 KM/m becomes 0.1 KM/cm — i.e. divide by the conversion factor.
 */
export function convertUnitPrice(price: DecimalInput, from: string, to: string): Decimal {
  return dec(price).div(conversionFactor(from, to));
}

/** All canonical unit codes, for <select> options. */
export function allUnitCodes(): string[] {
  return UNITS.map((u) => u.code);
}
