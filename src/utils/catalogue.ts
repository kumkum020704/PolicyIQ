/**
 * Shared, precomputed catalogue lookups. Since the dataset is static we build
 * the id→policy map and the match-score index once at module load and reuse
 * them everywhere, instead of recomputing per component.
 */
import { POLICIES } from "@/data/policies";
import { buildScoreIndex } from "./score";
import { deriveSignals, type Signal } from "./recommend";

export const POLICY_BY_ID: ReadonlyMap<string, (typeof POLICIES)[number]> = new Map(
  POLICIES.map((p) => [p.id, p]),
);

export const SCORE_INDEX = buildScoreIndex(POLICIES);

export function getPolicy(id: string) {
  return POLICY_BY_ID.get(id);
}

export function getScore(id: string): number {
  return SCORE_INDEX[id]?.total ?? 0;
}

/** Map of id→total score, handy for components that take a scores record. */
export const SCORE_TOTALS: Record<string, number> = Object.fromEntries(
  POLICIES.map((p) => [p.id, SCORE_INDEX[p.id].total]),
);

/** Stable per-policy signal badges — computed once so memoised cards don't churn. */
export const SIGNALS_BY_ID: Record<string, Signal[]> = Object.fromEntries(
  POLICIES.map((p) => [p.id, deriveSignals(p, SCORE_INDEX[p.id])]),
);
