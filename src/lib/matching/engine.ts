/**
 * The CjenikSync product-matching engine.
 *
 * Layered, deterministic, explainable. The AI layer is strictly optional and
 * lives outside this module (see ./ai.ts) — `matchProduct` never calls the
 * network, so importing and comparing work with AI disabled or unavailable.
 *
 *   Layer 1  exact identifiers   EAN, manufacturer part number, internal SKU
 *   Layer 2  saved user rules    previously confirmed supplier -> master links
 *   Layer 3  text normalization  (src/lib/normalize.ts)
 *   Layer 4  token similarity    Jaccard + containment + Jaro-Winkler + gates
 *   Layer 5  optional AI         only for the uncertain band, never automatic
 */
import {
  extractAttributes,
  normalizeBrand,
  normalizeEan,
  normalizeIdentifier,
  normalizeProductName,
  type ProductAttributes,
} from '../normalize';
import { nameSimilarity, roundScore } from '../similarity';
import { unitsCompatible } from '../units';
import {
  DEFAULT_THRESHOLDS,
  type IncomingProduct,
  type MasterCandidate,
  type MatchCandidate,
  type MatchConflict,
  type MatchReason,
  type MatchResult,
  type MatchThresholds,
  type SavedMatchRule,
} from './types';

/** Pre-computed view of a master product; build once per import, reuse per row. */
export interface PreparedMaster {
  master: MasterCandidate;
  normalizedName: string;
  tokens: Set<string>;
  attributes: ProductAttributes;
  brandNorm: string;
  mpnNorm: string;
  eanNorm: string | null;
  internalSkuNorm: string;
}

export interface MatchIndex {
  masters: PreparedMaster[];
  byEan: Map<string, PreparedMaster[]>;
  byMpn: Map<string, PreparedMaster[]>;
  byInternalSku: Map<string, PreparedMaster[]>;
  byNormalizedName: Map<string, PreparedMaster[]>;
  /** Inverted token index used to shortlist candidates before fuzzy scoring. */
  byToken: Map<string, PreparedMaster[]>;
  byId: Map<string, PreparedMaster>;
}

function push<K, V>(map: Map<K, V[]>, key: K, value: V): void {
  const existing = map.get(key);
  if (existing) existing.push(value);
  else map.set(key, [value]);
}

export function prepareMaster(master: MasterCandidate, stripPrefixes: readonly string[] = []): PreparedMaster {
  const normalizedName = normalizeProductName(master.name, { stripPrefixes });
  return {
    master,
    normalizedName,
    tokens: new Set(normalizedName.split(' ').filter(Boolean)),
    attributes: extractAttributes(normalizedName),
    brandNorm: normalizeBrand(master.brand),
    mpnNorm: normalizeIdentifier(master.mpn),
    eanNorm: normalizeEan(master.ean),
    internalSkuNorm: normalizeIdentifier(master.internalSku),
  };
}

/** Build the lookup structures once per import run. */
export function buildMatchIndex(
  masters: readonly MasterCandidate[],
  stripPrefixes: readonly string[] = [],
): MatchIndex {
  const index: MatchIndex = {
    masters: [],
    byEan: new Map(),
    byMpn: new Map(),
    byInternalSku: new Map(),
    byNormalizedName: new Map(),
    byToken: new Map(),
    byId: new Map(),
  };
  for (const master of masters) {
    const prepared = prepareMaster(master, stripPrefixes);
    index.masters.push(prepared);
    index.byId.set(master.id, prepared);
    if (prepared.eanNorm) push(index.byEan, prepared.eanNorm, prepared);
    if (prepared.mpnNorm) push(index.byMpn, prepared.mpnNorm, prepared);
    if (prepared.internalSkuNorm) push(index.byInternalSku, prepared.internalSkuNorm, prepared);
    if (prepared.normalizedName) push(index.byNormalizedName, prepared.normalizedName, prepared);
    for (const token of prepared.tokens) push(index.byToken, token, prepared);
  }
  return index;
}

/**
 * Shortlist masters that share at least one token with the incoming name.
 * Without this, a 20 000-product catalogue would need 20 000 fuzzy comparisons
 * per imported row. Tokens that appear in more than `maxTokenFanout` products
 * (e.g. "cijev") are skipped as index entries — they carry no selectivity — but
 * we always fall back to a full scan if the shortlist comes back empty.
 */
function shortlist(index: MatchIndex, tokens: Set<string>, maxTokenFanout = 400): PreparedMaster[] {
  const seen = new Set<string>();
  const result: PreparedMaster[] = [];
  for (const token of tokens) {
    const bucket = index.byToken.get(token);
    if (!bucket || bucket.length > maxTokenFanout) continue;
    for (const prepared of bucket) {
      if (seen.has(prepared.master.id)) continue;
      seen.add(prepared.master.id);
      result.push(prepared);
    }
  }
  if (result.length === 0) return index.masters;
  return result;
}

/** True when the two lists share at least one value. */
function overlaps(a: readonly string[], b: readonly string[]): boolean {
  const set = new Set(b);
  return a.some((value) => set.has(value));
}

function sameSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const sa = [...a].sort();
  const sb = [...b].sort();
  return sa.every((value, i) => value === sb[i]);
}

interface AttributeVerdict {
  conflicts: MatchConflict[];
  /** Upper bound the conflicts impose on the confidence. */
  cap: number;
}

/**
 * Attribute conflicts are HARD signals. A 20 mm pipe and a 25 mm pipe share
 * almost every word, so name similarity alone would happily merge them. When
 * both sides state a diameter/dimension and they disagree, we cap the score
 * below the review threshold rather than merely subtracting a few points.
 */
function compareAttributes(a: ProductAttributes, b: ProductAttributes): AttributeVerdict {
  const conflicts: MatchConflict[] = [];
  let cap = 1;

  if (a.diameters.length > 0 && b.diameters.length > 0 && !sameSet(a.diameters, b.diameters)) {
    conflicts.push({
      code: 'diameter_mismatch',
      label: 'Različit promjer',
      detail: `${a.diameters.join(', ')} ≠ ${b.diameters.join(', ')}`,
    });
    cap = Math.min(cap, 0.4);
  }
  if (a.dimensions.length > 0 && b.dimensions.length > 0 && !sameSet(a.dimensions, b.dimensions)) {
    conflicts.push({
      code: 'dimension_mismatch',
      label: 'Različite dimenzije',
      detail: `${a.dimensions.join(', ')} ≠ ${b.dimensions.join(', ')}`,
    });
    cap = Math.min(cap, 0.4);
  }
  if (
    a.pressureRatings.length > 0 &&
    b.pressureRatings.length > 0 &&
    !sameSet(a.pressureRatings, b.pressureRatings)
  ) {
    conflicts.push({
      code: 'pressure_mismatch',
      label: 'Različita klasa pritiska',
      detail: `${a.pressureRatings.join(', ')} ≠ ${b.pressureRatings.join(', ')}`,
    });
    cap = Math.min(cap, 0.5);
  }
  // Measures are compared by OVERLAP, not set equality: one supplier writes
  // "cijev 4m" and another "cijev 20mm 4m" for the same article, so demanding
  // identical measure sets would flag a conflict that is not there. Only a
  // complete absence of shared measures is suspicious.
  if (a.measures.length > 0 && b.measures.length > 0 && !overlaps(a.measures, b.measures)) {
    conflicts.push({
      code: 'measure_mismatch',
      label: 'Različita mjera u nazivu',
      detail: `${a.measures.join(', ')} ≠ ${b.measures.join(', ')}`,
    });
    cap = Math.min(cap, 0.8);
  }
  return { conflicts, cap };
}

export interface MatchOptions {
  thresholds?: Partial<MatchThresholds>;
  /** Supplier-specific noise prefixes stripped from names before comparison. */
  stripPrefixes?: readonly string[];
  /** How many runner-up candidates to return. */
  maxAlternatives?: number;
}

/**
 * Match one incoming supplier product against the master catalogue.
 * Pure and synchronous: no I/O, no network, no clock.
 */
export function matchProduct(
  incoming: IncomingProduct,
  index: MatchIndex,
  savedRules: readonly SavedMatchRule[],
  options: MatchOptions = {},
): MatchResult {
  const thresholds: MatchThresholds = { ...DEFAULT_THRESHOLDS, ...options.thresholds };
  const maxAlternatives = options.maxAlternatives ?? 3;
  const stripPrefixes = options.stripPrefixes ?? [];

  const normalizedName = normalizeProductName(incoming.name, { stripPrefixes });
  const tokens = new Set(normalizedName.split(' ').filter(Boolean));
  const attributes = extractAttributes(normalizedName);
  const brandNorm = normalizeBrand(incoming.brand);
  const mpnNorm = normalizeIdentifier(incoming.mpn);
  const eanNorm = normalizeEan(incoming.ean);
  const skuNorm = normalizeIdentifier(incoming.supplierSku);

  const finish = (candidate: MatchCandidate | null, alternatives: MatchCandidate[] = []): MatchResult => {
    if (candidate === null) {
      return { status: 'unmatched', best: null, alternatives, usedAi: false };
    }
    const status =
      candidate.confidence >= thresholds.autoAccept
        ? 'auto_matched'
        : candidate.confidence >= thresholds.review
          ? 'needs_review'
          : 'unmatched';
    return {
      status,
      best: status === 'unmatched' ? null : candidate,
      alternatives,
      usedAi: false,
    };
  };

  /* ── Layer 2 first: an explicit human decision outranks every heuristic ── */
  if (skuNorm) {
    const rule = savedRules.find(
      (r) => r.supplierId === incoming.supplierId && r.supplierSkuNorm !== null && r.supplierSkuNorm === skuNorm,
    );
    const target = rule ? index.byId.get(rule.masterProductId) : undefined;
    if (rule && target) {
      return finish({
        masterProductId: rule.masterProductId,
        confidence: 1,
        method: 'saved_rule_sku',
        reasons: [
          {
            code: 'saved_rule_sku',
            label: 'Ranije potvrđeno pravilo za šifru dobavljača',
            detail: `${incoming.supplierSku ?? ''} → ${target.master.name}`,
          },
        ],
        conflicts: [],
      });
    }
  }
  if (normalizedName) {
    const rule = savedRules.find(
      (r) => r.supplierId === incoming.supplierId && r.normalizedName !== null && r.normalizedName === normalizedName,
    );
    const target = rule ? index.byId.get(rule.masterProductId) : undefined;
    if (rule && target) {
      return finish({
        masterProductId: rule.masterProductId,
        confidence: 0.99,
        method: 'saved_rule_name',
        reasons: [
          {
            code: 'saved_rule_name',
            label: 'Ranije potvrđeno pravilo za naziv proizvoda',
            detail: `"${incoming.name}" → ${target.master.name}`,
          },
        ],
        conflicts: [],
      });
    }
  }

  /* ── Layer 1: exact identifiers ── */
  if (eanNorm) {
    const hits = index.byEan.get(eanNorm);
    const hit = hits?.[0];
    if (hit) {
      return finish({
        masterProductId: hit.master.id,
        confidence: 1,
        method: 'ean',
        reasons: [{ code: 'ean', label: 'Identičan EAN/barkod', detail: eanNorm }],
        conflicts: [],
      });
    }
  }
  if (mpnNorm) {
    const hits = index.byMpn.get(mpnNorm) ?? [];
    // With several masters on the same MPN the code is not unique enough to
    // decide alone; fall through to scoring instead of guessing.
    const hit = hits.length === 1 ? hits[0] : undefined;
    if (hit) {
      const brandConflict =
        brandNorm !== '' && hit.brandNorm !== '' && brandNorm !== hit.brandNorm
          ? [{ code: 'brand_mismatch', label: 'Različit brend', detail: `${brandNorm} ≠ ${hit.brandNorm}` }]
          : [];
      return finish({
        masterProductId: hit.master.id,
        confidence: brandConflict.length > 0 ? 0.7 : 0.97,
        method: 'mpn',
        reasons: [{ code: 'mpn', label: 'Identičan kataloški broj proizvođača', detail: mpnNorm }],
        conflicts: brandConflict,
      });
    }
  }
  if (skuNorm) {
    const hits = index.byInternalSku.get(skuNorm) ?? [];
    const hit = hits.length === 1 ? hits[0] : undefined;
    if (hit) {
      return finish({
        masterProductId: hit.master.id,
        confidence: 0.9,
        method: 'internal_sku',
        reasons: [
          {
            code: 'internal_sku',
            label: 'Šifra dobavljača odgovara internoj šifri',
            detail: skuNorm,
          },
        ],
        conflicts: [],
      });
    }
  }

  /* ── Layer 3: exact match on the normalized name ── */
  if (normalizedName) {
    const hits = index.byNormalizedName.get(normalizedName) ?? [];
    const hit = hits.length === 1 ? hits[0] : undefined;
    if (hit) {
      return finish({
        masterProductId: hit.master.id,
        confidence: 0.93,
        method: 'exact_normalized_name',
        reasons: [
          {
            code: 'exact_normalized_name',
            label: 'Identičan naziv nakon normalizacije',
            detail: normalizedName,
          },
        ],
        conflicts: [],
      });
    }
  }

  /* ── Layer 4: token similarity over a shortlisted candidate set ── */
  if (tokens.size === 0) {
    return { status: 'unmatched', best: null, alternatives: [], usedAi: false };
  }

  const scored: MatchCandidate[] = [];
  for (const candidate of shortlist(index, tokens)) {
    const reasons: MatchReason[] = [];
    const conflicts: MatchConflict[] = [];

    const base = nameSimilarity(normalizedName, candidate.normalizedName);
    if (base < 0.3) continue;
    reasons.push({
      code: 'name_similarity',
      label: 'Sličnost naziva',
      detail: `${Math.round(base * 100)} % — "${normalizedName}" ↔ "${candidate.normalizedName}"`,
    });

    let score = base;
    let cap = 1;

    // Brand agreement is a strong signal in both directions.
    if (brandNorm !== '' && candidate.brandNorm !== '') {
      if (brandNorm === candidate.brandNorm) {
        score += 0.08;
        reasons.push({ code: 'brand_match', label: 'Isti brend', detail: candidate.master.brand ?? brandNorm });
      } else {
        conflicts.push({
          code: 'brand_mismatch',
          label: 'Različit brend',
          detail: `${incoming.brand ?? brandNorm} ≠ ${candidate.master.brand ?? candidate.brandNorm}`,
        });
        cap = Math.min(cap, 0.5);
      }
    }

    // A manufacturer code stated on both sides that disagrees is near-fatal.
    if (mpnNorm !== '' && candidate.mpnNorm !== '') {
      if (mpnNorm === candidate.mpnNorm) {
        score += 0.15;
        reasons.push({ code: 'mpn_match', label: 'Isti kataloški broj', detail: mpnNorm });
      } else {
        conflicts.push({
          code: 'mpn_mismatch',
          label: 'Različit kataloški broj',
          detail: `${mpnNorm} ≠ ${candidate.mpnNorm}`,
        });
        cap = Math.min(cap, 0.35);
      }
    }

    // Two different EANs mean two different articles, full stop.
    if (eanNorm && candidate.eanNorm && eanNorm !== candidate.eanNorm) {
      conflicts.push({
        code: 'ean_mismatch',
        label: 'Različit EAN',
        detail: `${eanNorm} ≠ ${candidate.eanNorm}`,
      });
      cap = Math.min(cap, 0.3);
    }

    const attrVerdict = compareAttributes(attributes, candidate.attributes);
    conflicts.push(...attrVerdict.conflicts);
    cap = Math.min(cap, attrVerdict.cap);

    // Unit compatibility: a mismatch does not disprove the match (packaging
    // explains most of them) but it must be visible to the reviewer.
    if (incoming.unit && !unitsCompatible(incoming.unit, candidate.master.baseUnit)) {
      const packExplains =
        incoming.packQty !== null && incoming.packQty !== '' && incoming.packQty !== '1';
      if (!packExplains) {
        conflicts.push({
          code: 'unit_mismatch',
          label: 'Nespojive jedinice mjere',
          detail: `${incoming.unit} ↔ ${candidate.master.baseUnit}`,
        });
        score -= 0.05;
      }
    }

    if (candidate.master.category && incoming.category) {
      const sameCategory =
        normalizeProductName(candidate.master.category) === normalizeProductName(incoming.category);
      if (sameCategory) {
        score += 0.03;
        reasons.push({ code: 'category_match', label: 'Ista kategorija', detail: candidate.master.category });
      }
    }

    const confidence = roundScore(Math.min(score, cap));
    scored.push({
      masterProductId: candidate.master.id,
      confidence,
      method: 'fuzzy',
      reasons,
      conflicts,
    });
  }

  scored.sort((a, b) => b.confidence - a.confidence || a.masterProductId.localeCompare(b.masterProductId));
  const best = scored[0] ?? null;
  if (!best) return { status: 'unmatched', best: null, alternatives: [], usedAi: false };

  const alternatives = scored.slice(1, 1 + maxAlternatives).filter((c) => c.confidence >= 0.3);

  // Two candidates that score almost identically are genuinely ambiguous —
  // never auto-accept those, no matter how high the absolute score is.
  const runnerUp = scored[1];
  if (runnerUp && best.confidence - runnerUp.confidence < 0.05 && best.confidence >= thresholds.autoAccept) {
    const damped: MatchCandidate = {
      ...best,
      confidence: roundScore(Math.min(best.confidence, thresholds.autoAccept - 0.01)),
      conflicts: [
        ...best.conflicts,
        {
          code: 'ambiguous_candidates',
          label: 'Više proizvoda podjednako odgovara',
          detail: `${scored.length} kandidata sa sličnim rezultatom`,
        },
      ],
    };
    return { ...finish(damped, alternatives), status: 'needs_review', best: damped };
  }

  return finish(best, alternatives);
}

/** Confidence band in which asking the AI is worthwhile. */
export function shouldConsultAi(result: MatchResult, thresholds: MatchThresholds = DEFAULT_THRESHOLDS): boolean {
  if (result.status === 'auto_matched' || result.status === 'confirmed') return false;
  const confidence = result.best?.confidence ?? 0;
  return confidence >= thresholds.aiLower || result.alternatives.length > 0 || result.status === 'unmatched';
}
