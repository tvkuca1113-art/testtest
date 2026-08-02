/**
 * Deterministic text normalization for product names, SKUs and identifiers.
 *
 * Layer 3 of the matching engine. Everything here is pure and reversible-by-eye
 * so a user can be shown *why* two names were considered the same.
 */

/** Latin transliteration of BCS diacritics + Cyrillic, and Ø -> "fi". */
const CHAR_MAP: Record<string, string> = {
  č: 'c', ć: 'c', ž: 'z', š: 's', đ: 'dj',
  Č: 'C', Ć: 'C', Ž: 'Z', Š: 'S', Đ: 'Dj',
  ø: 'fi', Ø: 'fi', '⌀': 'fi', '∅': 'fi',
  '×': 'x', '·': ' ', '–': '-', '—': '-', '−': '-',
  '“': '"', '”': '"', '„': '"', '’': "'", '‘': "'",
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ж: 'z', з: 'z', и: 'i',
  ј: 'j', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's',
  т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'c', џ: 'dz', ш: 's',
  љ: 'lj', њ: 'nj', ћ: 'c', ђ: 'dj',
};

/** Latinize BCS/Cyrillic characters and strip remaining combining marks. */
export function transliterate(input: string): string {
  let out = '';
  for (const ch of input) {
    out += CHAR_MAP[ch] ?? ch;
  }
  return out.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

/**
 * Words that carry no discriminating information in a product name. Removing
 * them keeps token-set similarity from being diluted by boilerplate.
 */
const STOPWORDS = new Set([
  'artikal', 'artikl', 'proizvod', 'proizvoda', 'roba',
  'za', 'sa', 'bez', 'i', 'u', 'na', 'od', 'do', 'po',
  'the', 'and', 'with', 'for', 'of',
  'novo', 'akcija', 'akcijska', 'rasprodaja', 'popust',
  'tip', 'model', 'serija', 'oznaka',
  'x',
]);

/**
 * Unit-ish tokens that should be normalized inside product names so that
 * "4M", "4 m", "4 metra" all collapse to "4m".
 */
const INLINE_UNIT_MAP: Record<string, string> = {
  m: 'm', mt: 'm', met: 'm', metar: 'm', metra: 'm', metara: 'm', metre: 'm',
  meter: 'm', meters: 'm', mtr: 'm', duzni: 'm', lm: 'm',
  mm: 'mm', milimetar: 'mm', milimetara: 'mm',
  cm: 'cm', centimetar: 'cm', centimetara: 'cm',
  kg: 'kg', kilogram: 'kg', kilograma: 'kg', kile: 'kg',
  g: 'g', gr: 'g', gram: 'g', grama: 'g',
  l: 'l', lit: 'l', litar: 'l', litra: 'l', litara: 'l', litre: 'l', litara2: 'l',
  ml: 'ml',
  kom: 'kom', komad: 'kom', komada: 'kom', kmd: 'kom', pcs: 'kom', pc: 'kom',
  w: 'w', watt: 'w', vati: 'w', kw: 'kw', v: 'v', volt: 'v',
  bar: 'bar', pn: 'pn', din: 'din',
};

export interface NormalizeOptions {
  /**
   * Supplier-specific noise prefixes to drop, e.g. "AKCIJA", "NOVO", a supplier
   * brand stamped onto every row. Compared case-insensitively after transliteration.
   */
  stripPrefixes?: readonly string[];
  /** Keep stopwords (useful when the name is very short). */
  keepStopwords?: boolean;
}

/**
 * Full normalization pipeline for a product name.
 *
 *  "PPR CIJEV 20x3.4  4M"          -> "ppr cijev 20x3.4 4m"
 *  "Cijev PPR Ø20 PN20, komad 4 m" -> "cijev ppr fi20 pn20 kom 4m"
 *  "PPR pipe 20mm x 4m"            -> "ppr pipe 20mm x 4m"
 */
export function normalizeProductName(raw: unknown, options: NormalizeOptions = {}): string {
  if (raw === null || raw === undefined) return '';
  let s = transliterate(String(raw)).toLowerCase();

  // Drop configured supplier noise prefixes (repeatedly — files often stack them).
  const prefixes = (options.stripPrefixes ?? []).map((p) => transliterate(p).toLowerCase().trim()).filter(Boolean);
  let changed = true;
  while (changed) {
    changed = false;
    s = s.trim();
    for (const prefix of prefixes) {
      if (s.startsWith(prefix)) {
        s = s.slice(prefix.length);
        changed = true;
      }
    }
  }

  // Decimal comma -> dot, but only between digits ("20,5" not "cijev, ppr").
  s = s.replace(/(\d),(\d)/g, '$1.$2');
  // Collapse "20 x 3.4" / "20 × 3,4" into "20x3.4"
  s = s.replace(/(\d)\s*[x*]\s*(\d)/g, '$1x$2');
  // "fi 20" -> "fi20", "dn 20" -> "dn20", "pn 20" -> "pn20"
  s = s.replace(/\b(fi|dn|pn|d)\s+(\d)/g, '$1$2');
  // Split a number stuck to a following letter group: "20mm" stays, but we want
  // a token boundary so "4m" and "4 m" agree — handled by the joiner below.
  s = s.replace(/[^\p{L}\p{N}.]+/gu, ' ');

  const rawTokens = s.split(' ').filter(Boolean);
  const tokens: string[] = [];
  for (let i = 0; i < rawTokens.length; i++) {
    const token = rawTokens[i];
    if (token === undefined) continue;
    let t = token.replace(/^\.+|\.+$/g, '');
    if (t === '') continue;

    // "4" followed by "m" -> "4m"
    const next = rawTokens[i + 1];
    if (/^\d+(\.\d+)?$/.test(t) && next !== undefined) {
      const unit = INLINE_UNIT_MAP[next.replace(/^\.+|\.+$/g, '')];
      if (unit) {
        tokens.push(`${t}${unit}`);
        i += 1;
        continue;
      }
    }

    // "4metra" -> "4m"
    const glued = /^(\d+(?:\.\d+)?)([a-z]+)$/.exec(t);
    if (glued) {
      const num = glued[1];
      const suffix = glued[2];
      if (num !== undefined && suffix !== undefined) {
        const unit = INLINE_UNIT_MAP[suffix];
        if (unit) {
          tokens.push(`${num}${unit}`);
          continue;
        }
      }
    }

    // Standalone unit word -> canonical abbreviation
    const unitWord = INLINE_UNIT_MAP[t];
    if (unitWord && t.length > 2) t = unitWord;

    if (!options.keepStopwords && STOPWORDS.has(t)) continue;
    tokens.push(t);
  }

  return tokens.join(' ');
}

/** Tokens of a normalized name, deduplicated, order-independent. */
export function tokenSet(normalized: string): Set<string> {
  return new Set(normalized.split(' ').filter(Boolean));
}

/**
 * Normalize an identifier (SKU, catalogue number, manufacturer part number).
 * Keeps only alphanumerics, uppercased — "AB-123 / 4" and "ab1234" both become
 * "AB1234", which is how suppliers actually re-type each other's codes.
 */
export function normalizeIdentifier(raw: unknown): string {
  if (raw === null || raw === undefined) return '';
  return transliterate(String(raw)).toUpperCase().replace(/[^A-Z0-9]/g, '');
}

/**
 * Normalize and validate an EAN/GTIN. Returns null when the value is not a
 * plausible EAN-8/12/13/14 with a valid check digit — a wrong EAN is worse than
 * no EAN because Layer 1 matches on it with full confidence.
 */
export function normalizeEan(raw: unknown): string | null {
  if (raw === null || raw === undefined) return null;
  let digits = String(raw).trim();
  // Spreadsheets love turning EANs into "3.86012E+12".
  if (/^\d+(\.\d+)?e\+?\d+$/i.test(digits)) {
    const asNumber = Number(digits);
    if (!Number.isFinite(asNumber) || !Number.isSafeInteger(asNumber)) return null;
    digits = String(asNumber);
  }
  digits = digits.replace(/[^0-9]/g, '');
  if (![8, 12, 13, 14].includes(digits.length)) return null;
  return isValidGtinCheckDigit(digits) ? digits : null;
}

/** Standard GS1 mod-10 check digit validation. */
export function isValidGtinCheckDigit(digits: string): boolean {
  if (!/^\d+$/.test(digits)) return false;
  const body = digits.slice(0, -1);
  const check = Number(digits.slice(-1));
  let sum = 0;
  // Weights alternate 3,1,3,1... reading right-to-left from the digit before the check digit.
  for (let i = body.length - 1, weightIsThree = true; i >= 0; i--, weightIsThree = !weightIsThree) {
    const d = Number(body[i]);
    sum += d * (weightIsThree ? 3 : 1);
  }
  return (10 - (sum % 10)) % 10 === check;
}

export interface ProductAttributes {
  /** Nominal diameter tokens: fi20, dn25 */
  diameters: string[];
  /** Dimension expressions: 20x3.4 */
  dimensions: string[];
  /** Pressure ratings: pn20 */
  pressureRatings: string[];
  /** Numeric+unit tokens: 4m, 750w, 1.5kg */
  measures: string[];
  /** Bare numbers that are not covered above — model numbers, sizes. */
  numbers: string[];
}

/**
 * Pull structured attributes out of a normalized name. Two products that
 * disagree on a diameter or a dimension are almost never the same article, so
 * the matcher uses these as hard gates rather than soft signals.
 */
export function extractAttributes(normalized: string): ProductAttributes {
  const attrs: ProductAttributes = {
    diameters: [], dimensions: [], pressureRatings: [], measures: [], numbers: [],
  };
  for (const token of normalized.split(' ')) {
    if (token === '') continue;
    if (/^(fi|dn|d)\d+(\.\d+)?$/.test(token)) {
      attrs.diameters.push(token.replace(/^(fi|dn|d)/, 'fi'));
    } else if (/^pn\d+$/.test(token)) {
      attrs.pressureRatings.push(token);
    } else if (/^\d+(\.\d+)?(x\d+(\.\d+)?)+$/.test(token)) {
      attrs.dimensions.push(token);
    } else if (/^\d+(\.\d+)?[a-z]+$/.test(token)) {
      attrs.measures.push(token);
    } else if (/^\d+(\.\d+)?$/.test(token)) {
      attrs.numbers.push(token);
    }
  }
  return attrs;
}

/**
 * Normalize a brand for comparison. Brands get written "Grundfos", "GRUNDFOS",
 * "Grundfos d.o.o." — the legal-form suffix is noise.
 */
export function normalizeBrand(raw: unknown): string {
  if (raw === null || raw === undefined) return '';
  return transliterate(String(raw))
    .toLowerCase()
    .replace(/\b(d\.?o\.?o\.?|d\.?d\.?|gmbh|ltd|llc|inc|s\.?r\.?o\.?|a\.?d\.?)\b/g, '')
    .replace(/[^a-z0-9]+/g, '')
    .trim();
}

/**
 * Sanitize a user-supplied filename before it is echoed back or stored.
 * Strips directory traversal, control characters and leading dots.
 */
export function sanitizeFilename(raw: string, fallback = 'datoteka'): string {
  const base = raw.split(/[/\\]/).pop() ?? '';
  const cleaned = transliterate(base)
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .replace(/[^A-Za-z0-9._-]+/g, '_')
    .replace(/^[._]+/, '')
    .slice(0, 120);
  return cleaned === '' ? fallback : cleaned;
}
