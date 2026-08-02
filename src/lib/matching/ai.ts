/**
 * Layer 5 — OPTIONAL Anthropic assistance for genuinely ambiguous matches.
 *
 * Hard rules enforced here:
 *  - Server-only. The API key never reaches the browser.
 *  - Only the minimum fields for ONE uncertain pair leave the system: product
 *    names, brand, unit, package quantity. Never prices, never whole files,
 *    never supplier names or organisation identifiers.
 *  - The response is schema-validated. Anything unparseable is discarded.
 *  - The model never produces a number that is used in arithmetic. It only
 *    proposes a link, which a human confirms.
 *  - Any failure is swallowed into `{ ok: false }` so the deterministic import
 *    always completes.
 */
import 'server-only';
import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';
import type { IncomingProduct, MasterCandidate } from './types';

export const AiMatchSuggestionSchema = z.object({
  likely_match: z.boolean(),
  confidence: z.number().min(0).max(1),
  reasoning: z.string().min(1).max(500),
  conflicting_attributes: z.array(z.string().max(120)).max(10),
  fields_requiring_review: z.array(z.string().max(60)).max(10),
  /**
   * Index into the candidate list the model was shown, or null for "no match".
   * A negative index is normalised to null: some models express "none" that way
   * regardless of the schema, and treating it as an index would be a bug.
   */
  candidate_index: z
    .number()
    .int()
    .nullable()
    .transform((value) => (value === null || value < 0 ? null : value)),
});

export type AiMatchSuggestion = z.infer<typeof AiMatchSuggestionSchema>;

export type AiMatchOutcome =
  | { ok: true; suggestion: AiMatchSuggestion; masterProductId: string | null }
  | { ok: false; error: string };

const MODEL = process.env.ANTHROPIC_MODEL ?? 'claude-haiku-4-5-20251001';

const SYSTEM_PROMPT = `You are a product-catalogue matching assistant for a B2B procurement tool used by suppliers and retailers in Bosnia and Herzegovina and the wider Balkan region.

You are given ONE incoming supplier product and a short list of candidate master products. Decide whether the incoming product is the SAME physical article as one of the candidates.

Rules:
- Product names may be written in Bosnian, Croatian, Serbian or English, with or without diacritics.
- Different diameters, dimensions, pressure ratings, lengths, power ratings or materials mean DIFFERENT articles. Never match across them.
- Different packaging of the same article (per piece vs per pack) IS the same article.
- Be conservative. If unsure, set likely_match to false and a low confidence.
- Never invent prices or quantities. You are not asked about money.

Respond with the match_product tool. Do not write prose.`;

const TOOL_SCHEMA = {
  name: 'match_product',
  description: 'Report whether the incoming product matches one of the candidates.',
  input_schema: {
    type: 'object' as const,
    properties: {
      likely_match: { type: 'boolean', description: 'True when one candidate is the same article.' },
      candidate_index: {
        type: ['integer', 'null'],
        description: 'Zero-based index of the matching candidate, or null when none match.',
      },
      confidence: { type: 'number', description: 'Confidence between 0 and 1.' },
      reasoning: { type: 'string', description: 'One or two short sentences, in Bosnian.' },
      conflicting_attributes: {
        type: 'array',
        items: { type: 'string' },
        description: 'Attributes that disagree between the products, e.g. "promjer", "duzina".',
      },
      fields_requiring_review: {
        type: 'array',
        items: { type: 'string' },
        description: 'Fields a human should verify, e.g. "jedinica mjere", "pakovanje".',
      },
    },
    required: [
      'likely_match',
      'candidate_index',
      'confidence',
      'reasoning',
      'conflicting_attributes',
      'fields_requiring_review',
    ],
  },
};

/** Only these fields ever leave the system. Prices are deliberately excluded. */
function minimalProduct(p: { name: string; brand: string | null; unit: string | null; packQty: string | null }) {
  return {
    name: p.name.slice(0, 200),
    brand: p.brand?.slice(0, 60) ?? null,
    unit: p.unit,
    package_quantity: p.packQty,
  };
}

export function isAiConfigured(): boolean {
  return typeof process.env.ANTHROPIC_API_KEY === 'string' && process.env.ANTHROPIC_API_KEY.length > 0;
}

/**
 * Ask Anthropic about one uncertain pair. Returns `{ ok: false }` on any
 * problem — the caller routes the row to manual review instead.
 */
export async function suggestMatchWithAi(
  incoming: IncomingProduct,
  candidates: readonly MasterCandidate[],
  options: { timeoutMs?: number } = {},
): Promise<AiMatchOutcome> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return { ok: false, error: 'ANTHROPIC_API_KEY nije postavljen.' };
  if (candidates.length === 0) return { ok: false, error: 'Nema kandidata za poređenje.' };

  const trimmed = candidates.slice(0, 5);
  const payload = {
    incoming: minimalProduct({
      name: incoming.name,
      brand: incoming.brand,
      unit: incoming.unit,
      packQty: incoming.packQty,
    }),
    candidates: trimmed.map((c, i) => ({
      index: i,
      ...minimalProduct({ name: c.name, brand: c.brand, unit: c.baseUnit, packQty: c.packQty }),
    })),
  };

  try {
    const client = new Anthropic({ apiKey, timeout: options.timeoutMs ?? 15_000, maxRetries: 1 });
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 700,
      system: SYSTEM_PROMPT,
      tools: [TOOL_SCHEMA],
      tool_choice: { type: 'tool', name: 'match_product' },
      messages: [{ role: 'user', content: JSON.stringify(payload) }],
    });

    const toolUse = response.content.find((block) => block.type === 'tool_use');
    if (!toolUse || toolUse.type !== 'tool_use') {
      return { ok: false, error: 'Model nije vratio strukturirani odgovor.' };
    }

    const parsed = AiMatchSuggestionSchema.safeParse(toolUse.input);
    if (!parsed.success) {
      return { ok: false, error: `Neispravan oblik AI odgovora: ${parsed.error.issues[0]?.message ?? 'nepoznato'}` };
    }

    const suggestion = parsed.data;
    const index = suggestion.candidate_index;
    // Guard against an out-of-range index rather than trusting the model.
    const target = index !== null && index >= 0 && index < trimmed.length ? trimmed[index] : undefined;
    if (suggestion.likely_match && !target) {
      return { ok: false, error: 'AI je prijavio poklapanje bez ispravnog kandidata.' };
    }

    return {
      ok: true,
      suggestion,
      masterProductId: suggestion.likely_match && target ? target.id : null,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Nepoznata greška';
    return { ok: false, error: `Anthropic API greška: ${message}` };
  }
}
