/**
 * Fold an AI suggestion into a deterministic match result.
 *
 * Pure and testable — deliberately separate from ./ai.ts (which is server-only
 * and does the network call) so this policy can be unit-tested without a key.
 *
 * Policy:
 *  - AI can only ever RAISE a row from "unmatched" to "needs_review", or point
 *    the reviewer at a different candidate. It can never auto-accept.
 *  - Below `aiMinConfidence` the suggestion is recorded as context but the row
 *    still requires a human.
 *  - AI confidence is capped just under `autoAccept` so no AI-derived link is
 *    ever written without a person confirming it.
 */
import { DEFAULT_THRESHOLDS, type MatchCandidate, type MatchResult, type MatchThresholds } from './types';

export interface AiSuggestionInput {
  likely_match: boolean;
  confidence: number;
  reasoning: string;
  conflicting_attributes: string[];
  fields_requiring_review: string[];
  masterProductId: string | null;
}

export function applyAiSuggestion(
  deterministic: MatchResult,
  ai: AiSuggestionInput,
  thresholds: MatchThresholds = DEFAULT_THRESHOLDS,
): MatchResult {
  if (!ai.likely_match || ai.masterProductId === null) {
    // A negative AI opinion never downgrades a deterministic result; it is just
    // recorded so the reviewer sees that the AI disagreed.
    if (deterministic.best) {
      return {
        ...deterministic,
        usedAi: true,
        best: {
          ...deterministic.best,
          conflicts: [
            ...deterministic.best.conflicts,
            {
              code: 'ai_disagrees',
              label: 'AI ne smatra da je isti proizvod',
              detail: ai.reasoning,
            },
          ],
        },
      };
    }
    return { ...deterministic, usedAi: true };
  }

  // Never let AI push a row past the auto-accept line.
  const cappedConfidence = Math.min(ai.confidence, thresholds.autoAccept - 0.01);

  const candidate: MatchCandidate = {
    masterProductId: ai.masterProductId,
    confidence: Math.round(cappedConfidence * 10_000) / 10_000,
    method: 'ai_assisted',
    reasons: [
      { code: 'ai_suggestion', label: 'AI prijedlog', detail: ai.reasoning },
      ...ai.fields_requiring_review.map((field) => ({
        code: 'ai_review_field',
        label: 'Polje za provjeru',
        detail: field,
      })),
    ],
    conflicts: ai.conflicting_attributes.map((attr) => ({
      code: 'ai_conflict',
      label: 'AI je uočio razliku',
      detail: attr,
    })),
  };

  if (ai.confidence < thresholds.aiMinConfidence) {
    candidate.conflicts.push({
      code: 'ai_below_threshold',
      label: 'AI pouzdanost ispod praga',
      detail: `${Math.round(ai.confidence * 100)} % < ${Math.round(thresholds.aiMinConfidence * 100)} %`,
    });
  }

  const previousBest = deterministic.best;
  const alternatives = previousBest && previousBest.masterProductId !== candidate.masterProductId
    ? [previousBest, ...deterministic.alternatives]
    : deterministic.alternatives;

  // AI output is always a proposal, never a decision.
  return {
    status: 'needs_review',
    best: candidate,
    alternatives: alternatives.slice(0, 4),
    usedAi: true,
  };
}
