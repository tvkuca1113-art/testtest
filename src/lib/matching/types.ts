/** Shared types for the product-matching engine. */

export type MatchMethod =
  | 'ean'
  | 'mpn'
  | 'saved_rule_sku'
  | 'saved_rule_name'
  | 'internal_sku'
  | 'exact_normalized_name'
  | 'fuzzy'
  | 'ai_assisted'
  | 'none';

export type MatchStatus =
  /** Confidence high enough to link automatically. Still visible + reversible. */
  | 'auto_matched'
  /** Something plausible was found but a human must decide. */
  | 'needs_review'
  /** Nothing plausible — the user creates a new master product or picks one. */
  | 'unmatched'
  /** A person confirmed the link. */
  | 'confirmed'
  /** A person rejected the link. */
  | 'rejected';

export interface MatchReason {
  code: string;
  /** Bosnian, shown verbatim in the review queue. */
  label: string;
  /** Optional supporting detail (the two values compared). */
  detail?: string;
}

export interface MatchConflict {
  code: string;
  label: string;
  detail?: string;
}

/** A master product as the matcher needs to see it. */
export interface MasterCandidate {
  id: string;
  internalSku: string | null;
  name: string;
  brand: string | null;
  mpn: string | null;
  ean: string | null;
  baseUnit: string;
  /** Decimal string. */
  packQty: string;
  category: string | null;
}

/** A supplier row after column mapping, before matching. */
export interface IncomingProduct {
  supplierId: string;
  supplierSku: string | null;
  name: string;
  brand: string | null;
  mpn: string | null;
  ean: string | null;
  unit: string | null;
  /** Decimal string. */
  packQty: string | null;
  category: string | null;
}

/** A user-confirmed mapping that must win over any heuristic. */
export interface SavedMatchRule {
  supplierId: string;
  /** Normalized supplier SKU, or null when the rule keys on the name. */
  supplierSkuNorm: string | null;
  /** Normalized product name, or null when the rule keys on the SKU. */
  normalizedName: string | null;
  masterProductId: string;
}

export interface MatchCandidate {
  masterProductId: string;
  /** 0..1, rounded to 4 dp so repeated runs store identical values. */
  confidence: number;
  method: MatchMethod;
  reasons: MatchReason[];
  conflicts: MatchConflict[];
}

export interface MatchResult {
  status: MatchStatus;
  best: MatchCandidate | null;
  /** Runner-up candidates offered in the review queue, best-first. */
  alternatives: MatchCandidate[];
  /** True when an Anthropic call contributed to the result. */
  usedAi: boolean;
  /** Populated when AI was attempted but failed — never blocks the import. */
  aiError?: string;
}

export interface MatchThresholds {
  /** >= this confidence links automatically. */
  autoAccept: number;
  /** >= this confidence goes to the review queue; below it the row is unmatched. */
  review: number;
  /** Confidence band [aiLower, autoAccept) may consult the AI, when enabled. */
  aiLower: number;
  /** AI suggestions below this confidence are never auto-accepted. */
  aiMinConfidence: number;
}

export const DEFAULT_THRESHOLDS: MatchThresholds = {
  autoAccept: 0.92,
  review: 0.55,
  aiLower: 0.55,
  aiMinConfidence: 0.85,
};
