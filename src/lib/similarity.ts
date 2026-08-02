/**
 * Deterministic string-similarity primitives used by the matching engine.
 * All functions return a score in [0, 1] where 1 means identical.
 * No dependencies, no randomness — the same inputs always give the same score.
 */

/** Classic Levenshtein edit distance (two-row dynamic programming). */
export function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  let prev: number[] = Array.from({ length: b.length + 1 }, (_, i) => i);
  let curr: number[] = new Array<number>(b.length + 1).fill(0);

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= b.length; j++) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      const del = (prev[j] ?? 0) + 1;
      const ins = (curr[j - 1] ?? 0) + 1;
      const sub = (prev[j - 1] ?? 0) + cost;
      curr[j] = Math.min(del, ins, sub);
    }
    const swap = prev;
    prev = curr;
    curr = swap;
  }
  return prev[b.length] ?? 0;
}

/** Levenshtein distance rescaled to a [0,1] similarity. */
export function levenshteinSimilarity(a: string, b: string): number {
  const longest = Math.max(a.length, b.length);
  if (longest === 0) return 1;
  return 1 - levenshteinDistance(a, b) / longest;
}

/** Jaro similarity — good at catching transpositions and typos. */
export function jaro(a: string, b: string): number {
  if (a === b) return 1;
  if (a.length === 0 || b.length === 0) return 0;

  const matchWindow = Math.max(0, Math.floor(Math.max(a.length, b.length) / 2) - 1);
  const aMatched = new Array<boolean>(a.length).fill(false);
  const bMatched = new Array<boolean>(b.length).fill(false);

  let matches = 0;
  for (let i = 0; i < a.length; i++) {
    const start = Math.max(0, i - matchWindow);
    const end = Math.min(i + matchWindow + 1, b.length);
    for (let j = start; j < end; j++) {
      if (bMatched[j]) continue;
      if (a[i] !== b[j]) continue;
      aMatched[i] = true;
      bMatched[j] = true;
      matches++;
      break;
    }
  }
  if (matches === 0) return 0;

  let transpositions = 0;
  let k = 0;
  for (let i = 0; i < a.length; i++) {
    if (!aMatched[i]) continue;
    while (!bMatched[k]) k++;
    if (a[i] !== b[k]) transpositions++;
    k++;
  }
  const t = transpositions / 2;
  return (matches / a.length + matches / b.length + (matches - t) / matches) / 3;
}

/**
 * Jaro-Winkler: Jaro with a bonus for a shared prefix. Product codes and brand
 * names usually agree at the start, which is exactly where this helps.
 */
export function jaroWinkler(a: string, b: string, prefixScale = 0.1, maxPrefix = 4): number {
  const base = jaro(a, b);
  if (base === 0) return 0;
  let prefix = 0;
  const limit = Math.min(maxPrefix, a.length, b.length);
  while (prefix < limit && a[prefix] === b[prefix]) prefix++;
  return base + prefix * prefixScale * (1 - base);
}

/** Jaccard index over two token sets: |A ∩ B| / |A ∪ B|. */
export function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 && b.size === 0) return 1;
  let intersection = 0;
  for (const token of a) {
    if (b.has(token)) intersection++;
  }
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

/** Containment: how much of the SMALLER set is inside the larger one. */
export function containment(a: Set<string>, b: Set<string>): number {
  const smaller = a.size <= b.size ? a : b;
  const larger = a.size <= b.size ? b : a;
  if (smaller.size === 0) return 0;
  let hits = 0;
  for (const token of smaller) {
    if (larger.has(token)) hits++;
  }
  return hits / smaller.size;
}

/**
 * Token-set ratio: the workhorse for product names.
 *
 * Supplier names for the same article differ mostly by extra descriptive words
 * ("PPR CIJEV 20x3.4 4M" vs "Cijev PPR fi20 PN20 kom 4m"), so pure Jaccard is
 * too harsh. We blend Jaccard with containment (which ignores extra words in
 * the longer name) and add a character-level fallback so near-miss spellings
 * ("cirkulaciona" vs "cirkulacijska") still score.
 */
export function tokenSetRatio(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  const j = jaccard(a, b);
  const c = containment(a, b);

  // Character-level fallback on the sorted token join.
  const joinA = [...a].sort().join(' ');
  const joinB = [...b].sort().join(' ');
  const charSim = jaroWinkler(joinA, joinB);

  // Fuzzy token pairing: each token of the smaller set finds its best partner.
  const smaller = a.size <= b.size ? a : b;
  const larger = a.size <= b.size ? b : a;
  let pairedScore = 0;
  for (const token of smaller) {
    let best = 0;
    for (const other of larger) {
      const s = token === other ? 1 : jaroWinkler(token, other);
      if (s > best) best = s;
      if (best === 1) break;
    }
    // Only near-identical tokens count, otherwise everything pairs with everything.
    pairedScore += best >= 0.88 ? best : 0;
  }
  const fuzzyTokens = pairedScore / smaller.size;

  return 0.3 * j + 0.3 * c + 0.3 * fuzzyTokens + 0.1 * charSim;
}

/** Combined similarity for two normalized product names. */
export function nameSimilarity(normalizedA: string, normalizedB: string): number {
  if (normalizedA === '' || normalizedB === '') return 0;
  if (normalizedA === normalizedB) return 1;
  const setA = new Set(normalizedA.split(' ').filter(Boolean));
  const setB = new Set(normalizedB.split(' ').filter(Boolean));
  const tokens = tokenSetRatio(setA, setB);
  const chars = Math.max(levenshteinSimilarity(normalizedA, normalizedB), jaroWinkler(normalizedA, normalizedB));
  return clamp01(0.75 * tokens + 0.25 * chars);
}

export function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

/** Round a score to 4 decimals so stored confidences are stable across runs. */
export function roundScore(value: number): number {
  return Math.round(clamp01(value) * 10_000) / 10_000;
}
