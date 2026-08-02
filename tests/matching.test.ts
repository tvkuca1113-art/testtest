import { describe, expect, it } from 'vitest';
import { applyAiSuggestion } from '@/lib/matching/apply-ai';
import { buildMatchIndex, matchProduct } from '@/lib/matching/engine';
import { DEFAULT_THRESHOLDS, type IncomingProduct, type MasterCandidate, type SavedMatchRule } from '@/lib/matching/types';

const master = (over: Partial<MasterCandidate> & { id: string; name: string }): MasterCandidate => ({
  internalSku: null,
  brand: null,
  mpn: null,
  ean: null,
  baseUnit: 'kom',
  packQty: '1',
  category: null,
  ...over,
});

const incoming = (over: Partial<IncomingProduct> & { name: string }): IncomingProduct => ({
  supplierId: 'sup-1',
  supplierSku: null,
  brand: null,
  mpn: null,
  ean: null,
  unit: null,
  packQty: null,
  category: null,
  ...over,
});

const CATALOGUE: MasterCandidate[] = [
  master({
    id: 'p-ppr20',
    name: 'PPR cijev 20x3.4 PN20',
    internalSku: 'PPR-20',
    brand: 'Pestan',
    ean: '4006381333931',
    baseUnit: 'm',
    packQty: '4',
    category: 'PPR cijevi',
  }),
  master({
    id: 'p-ppr25',
    name: 'PPR cijev 25x4.2 PN20',
    internalSku: 'PPR-25',
    brand: 'Pestan',
    baseUnit: 'm',
    packQty: '4',
    category: 'PPR cijevi',
  }),
  master({
    id: 'p-pumpa',
    name: 'Cirkulaciona pumpa UPS 25-60 180',
    internalSku: 'PMP-2560',
    brand: 'Grundfos',
    mpn: 'UPS25-60-180',
    category: 'Pumpe',
  }),
  master({
    id: 'p-ventil',
    name: 'Kuglični ventil 1/2 mesing',
    internalSku: 'VNT-12',
    category: 'Ventili',
  }),
];

const index = buildMatchIndex(CATALOGUE);

describe('Layer 1 — exact identifiers', () => {
  it('matches on EAN with full confidence', () => {
    const result = matchProduct(
      incoming({ name: 'Nešto potpuno drugačije napisano', ean: '4006381333931' }),
      index,
      [],
    );
    expect(result.status).toBe('auto_matched');
    expect(result.best?.masterProductId).toBe('p-ppr20');
    expect(result.best?.method).toBe('ean');
    expect(result.best?.confidence).toBe(1);
  });

  it('ignores an EAN with a broken check digit and falls through', () => {
    const result = matchProduct(incoming({ name: 'Potpuno nepovezan artikal', ean: '4006381333932' }), index, []);
    expect(result.best?.method).not.toBe('ean');
  });

  it('matches on the manufacturer part number', () => {
    const result = matchProduct(incoming({ name: 'Pumpa cirkulaciona', mpn: 'ups 25-60-180' }), index, []);
    expect(result.status).toBe('auto_matched');
    expect(result.best?.masterProductId).toBe('p-pumpa');
    expect(result.best?.method).toBe('mpn');
  });

  it('downgrades an MPN match when the brand disagrees', () => {
    const result = matchProduct(
      incoming({ name: 'Pumpa cirkulaciona', mpn: 'UPS25-60-180', brand: 'Wilo' }),
      index,
      [],
    );
    expect(result.status).toBe('needs_review');
    expect(result.best?.conflicts.map((c) => c.code)).toContain('brand_mismatch');
  });

  it('matches a supplier SKU against the internal SKU', () => {
    const result = matchProduct(incoming({ name: 'Nepoznat naziv', supplierSku: 'ppr 20' }), index, []);
    expect(result.best?.masterProductId).toBe('p-ppr20');
    expect(result.best?.method).toBe('internal_sku');
  });
});

describe('Layer 2 — saved user rules', () => {
  const rules: SavedMatchRule[] = [
    { supplierId: 'sup-1', supplierSkuNorm: 'XZ99', normalizedName: null, masterProductId: 'p-ventil' },
    {
      supplierId: 'sup-1',
      supplierSkuNorm: null,
      normalizedName: 'cudan naziv dobavljaca',
      masterProductId: 'p-pumpa',
    },
  ];

  it('a confirmed SKU rule beats every heuristic', () => {
    // The name and the EAN both point at the PPR pipe, but the user has said
    // this supplier SKU is the ball valve. The human decision must win.
    const result = matchProduct(
      incoming({ name: 'PPR cijev 20x3.4 PN20', supplierSku: 'XZ-99', ean: '4006381333931' }),
      index,
      rules,
    );
    expect(result.best?.masterProductId).toBe('p-ventil');
    expect(result.best?.method).toBe('saved_rule_sku');
    expect(result.status).toBe('auto_matched');
  });

  it('a confirmed name rule applies on the next import', () => {
    const result = matchProduct(incoming({ name: 'Čudan naziv dobavljača' }), index, rules);
    expect(result.best?.masterProductId).toBe('p-pumpa');
    expect(result.best?.method).toBe('saved_rule_name');
  });

  it('rules are scoped to the supplier that created them', () => {
    const result = matchProduct(
      incoming({ supplierId: 'sup-2', name: 'Čudan naziv dobavljača' }),
      index,
      rules,
    );
    expect(result.best?.method).not.toBe('saved_rule_name');
  });

  it('a rule pointing at a deleted product is ignored rather than crashing', () => {
    const stale: SavedMatchRule[] = [
      { supplierId: 'sup-1', supplierSkuNorm: 'XZ99', normalizedName: null, masterProductId: 'p-deleted' },
    ];
    const result = matchProduct(incoming({ name: 'Kuglični ventil 1/2 mesing', supplierSku: 'XZ-99' }), index, stale);
    expect(result.best?.method).not.toBe('saved_rule_sku');
    expect(result.best?.masterProductId).toBe('p-ventil');
  });
});

describe('Layer 3/4 — normalized name and fuzzy matching', () => {
  it('matches the three spec spellings of the same PPR pipe', () => {
    const variants = ['PPR CIJEV 20x3.4 4M', 'Cijev PPR Ø20 PN20, komad 4 m', 'PPR cijev 20x3,4 PN 20'];
    for (const name of variants) {
      const result = matchProduct(incoming({ name, unit: 'kom', packQty: '4' }), index, []);
      expect(result.best?.masterProductId, `variant: ${name}`).toBe('p-ppr20');
      expect(result.status, `variant: ${name}`).not.toBe('unmatched');
    }
  });

  it('never confuses a 20 mm pipe with a 25 mm pipe', () => {
    const result = matchProduct(incoming({ name: 'PPR CIJEV 25x4.2 PN20' }), index, []);
    expect(result.best?.masterProductId).toBe('p-ppr25');

    // And the reverse: forcing a 20 vs 25 comparison must produce a conflict.
    const narrow = buildMatchIndex([CATALOGUE[1] as MasterCandidate]);
    const wrong = matchProduct(incoming({ name: 'PPR cijev 20x3.4 PN20' }), narrow, []);
    expect(wrong.status).toBe('unmatched');
  });

  it('routes a genuinely uncertain name to the review queue', () => {
    const result = matchProduct(incoming({ name: 'Ventil kuglasti 1/2' }), index, []);
    expect(result.status).toBe('needs_review');
    expect(result.best?.masterProductId).toBe('p-ventil');
    expect(result.best?.confidence).toBeLessThan(DEFAULT_THRESHOLDS.autoAccept);
    expect(result.best?.confidence).toBeGreaterThanOrEqual(DEFAULT_THRESHOLDS.review);
  });

  it('returns unmatched for a product that is not in the catalogue', () => {
    const result = matchProduct(incoming({ name: 'Akumulatorska bušilica 18V Li-Ion' }), index, []);
    expect(result.status).toBe('unmatched');
    expect(result.best).toBeNull();
  });

  it('explains every match it proposes', () => {
    const result = matchProduct(incoming({ name: 'PPR CIJEV 20x3.4 4M', brand: 'Pestan' }), index, []);
    expect(result.best?.reasons.length).toBeGreaterThan(0);
    expect(result.best?.reasons.some((r) => r.code === 'name_similarity' || r.code === 'exact_normalized_name')).toBe(
      true,
    );
  });

  it('refuses to auto-accept when two candidates score almost identically', () => {
    const twins = buildMatchIndex([
      master({ id: 'a', name: 'Termostat sobni digitalni' }),
      master({ id: 'b', name: 'Termostat sobni digitalni' }),
    ]);
    const result = matchProduct(incoming({ name: 'Termostat sobni digitalni' }), twins, []);
    expect(result.status).toBe('needs_review');
    expect(result.best?.conflicts.some((c) => c.code === 'ambiguous_candidates')).toBe(true);
  });

  it('offers alternatives so the reviewer can pick another product', () => {
    const result = matchProduct(incoming({ name: 'PPR cijev PN20' }), index, []);
    expect(result.alternatives.length).toBeGreaterThan(0);
  });

  it('handles an empty name without throwing', () => {
    const result = matchProduct(incoming({ name: '   ' }), index, []);
    expect(result.status).toBe('unmatched');
  });
});

describe('Layer 5 — AI suggestions are proposals, never decisions', () => {
  const deterministic = matchProduct(incoming({ name: 'Akumulatorska bušilica 18V' }), index, []);

  it('can lift an unmatched row into the review queue', () => {
    const result = applyAiSuggestion(deterministic, {
      likely_match: true,
      confidence: 0.95,
      reasoning: 'Isti proizvod, drugačije napisan.',
      conflicting_attributes: [],
      fields_requiring_review: ['jedinica mjere'],
      masterProductId: 'p-ventil',
    });
    expect(result.status).toBe('needs_review');
    expect(result.usedAi).toBe(true);
    expect(result.best?.masterProductId).toBe('p-ventil');
  });

  it('caps AI confidence below the auto-accept threshold', () => {
    const result = applyAiSuggestion(deterministic, {
      likely_match: true,
      confidence: 1,
      reasoning: 'Potpuno siguran.',
      conflicting_attributes: [],
      fields_requiring_review: [],
      masterProductId: 'p-ventil',
    });
    expect(result.best?.confidence).toBeLessThan(DEFAULT_THRESHOLDS.autoAccept);
    expect(result.status).toBe('needs_review');
  });

  it('flags a suggestion below the AI confidence threshold', () => {
    const result = applyAiSuggestion(deterministic, {
      likely_match: true,
      confidence: 0.6,
      reasoning: 'Možda.',
      conflicting_attributes: ['promjer'],
      fields_requiring_review: [],
      masterProductId: 'p-ventil',
    });
    expect(result.best?.conflicts.map((c) => c.code)).toContain('ai_below_threshold');
    expect(result.status).toBe('needs_review');
  });

  it('a negative AI opinion never erases a deterministic match', () => {
    const strong = matchProduct(incoming({ name: 'PPR cijev 20x3.4 PN20' }), index, []);
    const result = applyAiSuggestion(strong, {
      likely_match: false,
      confidence: 0.1,
      reasoning: 'Ne izgleda kao isti proizvod.',
      conflicting_attributes: [],
      fields_requiring_review: [],
      masterProductId: null,
    });
    expect(result.best?.masterProductId).toBe('p-ppr20');
    expect(result.best?.conflicts.map((c) => c.code)).toContain('ai_disagrees');
  });
});

describe('the engine never performs I/O', () => {
  it('matching is a pure synchronous function', () => {
    const result = matchProduct(incoming({ name: 'PPR cijev 20x3.4 PN20' }), index, []);
    expect(result).not.toBeInstanceOf(Promise);
    // Same input, same output — no clock, no randomness.
    const again = matchProduct(incoming({ name: 'PPR cijev 20x3.4 PN20' }), index, []);
    expect(again.best?.confidence).toBe(result.best?.confidence);
  });
});
