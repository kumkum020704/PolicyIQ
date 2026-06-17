/**
 * Recommendation helpers — derived purely from the catalogue + match scores.
 *
 * Two outputs:
 *  - `deriveSignals`: short badges shown on a card (Low Premium, Fast Claims…).
 *  - `recommendationReasons`: one-line "why we recommend this" sentences.
 *
 * Both reuse the per-type match-score breakdown so the labels stay consistent
 * with the score a user already sees, and contain no thresholds hand-tuned per
 * policy — everything is relative to the plan's own category.
 */
import type { Policy } from "@/types/policy";
import type { ScoreBreakdown, ScoreIndex } from "./score";
import { formatINRCompact } from "./format";

export type SignalTone = "trust" | "brand" | "violet" | "amber";

export interface Signal {
  label: string;
  tone: SignalTone;
}

/** A sub-score at/above this reads as a genuine strength worth badging. */
const STRONG = 80;

/** Data-driven badges for a card. Prioritised, de-duped and capped at three. */
export function deriveSignals(policy: Policy, score: ScoreBreakdown): Signal[] {
  const candidates: Signal[] = [];

  if (score.total >= 85) candidates.push({ label: "Best Value", tone: "trust" });
  if (score.affordability >= STRONG) candidates.push({ label: "Low Premium", tone: "brand" });
  if (score.coverage >= STRONG) candidates.push({ label: "High Coverage", tone: "violet" });
  if (score.reliability >= STRONG || policy.claimSettlementRatio >= 98)
    candidates.push({ label: "Fast Claims", tone: "trust" });
  if (policy.tags.includes("Family Plan"))
    candidates.push({ label: "Family Friendly", tone: "amber" });
  if (score.reputation >= STRONG || policy.rating >= 4.6)
    candidates.push({ label: "Top Rated", tone: "amber" });

  const seen = new Set<string>();
  return candidates
    .filter((s) => {
      if (seen.has(s.label)) return false;
      seen.add(s.label);
      return true;
    })
    .slice(0, 3);
}

/** Human-readable reasons a plan is recommended (max three). */
export function recommendationReasons(policy: Policy, score: ScoreBreakdown): string[] {
  const reasons: string[] = [];

  if (score.affordability >= STRONG)
    reasons.push("Among the most affordable in its category");
  if (policy.claimSettlementRatio >= 97)
    reasons.push(`${policy.claimSettlementRatio}% claims settled`);
  if (score.coverage >= STRONG)
    reasons.push(`High cover of ${formatINRCompact(policy.coverage)}`);
  if (policy.rating >= 4.5)
    reasons.push(`Rated ${policy.rating.toFixed(1)} by ${compactCount(policy.reviews)} customers`);
  if (policy.tags.includes("Family Plan"))
    reasons.push("Covers the whole family under one plan");

  if (reasons.length === 0)
    reasons.push("A well-rounded balance of cost and cover");

  return reasons.slice(0, 3);
}

function compactCount(n: number): string {
  if (n >= 10000) return `${Math.round(n / 1000)}k+`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k+`;
  return `${n}`;
}

export interface Explanation {
  title: string;
  detail: string;
}

/**
 * Richer "why this plan" explanation (3–5 points) derived from the score
 * breakdown and the plan's own numbers — used on the policy detail page.
 */
export function explainPolicy(policy: Policy, score: ScoreBreakdown): Explanation[] {
  const out: Explanation[] = [];

  if (score.affordability >= 70)
    out.push({
      title: "Affordable for what it offers",
      detail: `At ${formatINRCompact(policy.monthlyPremium)}/mo it scores ${score.affordability}/100 on affordability within its category.`,
    });
  if (score.coverage >= 70)
    out.push({
      title: "Generous coverage",
      detail: `Covers up to ${formatINRCompact(policy.coverage)} — a ${score.coverage}/100 coverage score versus similar plans.`,
    });
  if (policy.claimSettlementRatio >= 95)
    out.push({
      title: "Reliable claims",
      detail: `${policy.claimSettlementRatio}% of claims are settled, so payouts are dependable when you need them.`,
    });
  if (score.reputation >= 70 || policy.rating >= 4.4)
    out.push({
      title: "Trusted by customers",
      detail: `Rated ${policy.rating.toFixed(1)}/5 across ${policy.reviews.toLocaleString("en-IN")} reviews.`,
    });
  if (policy.tags.includes("Family Plan"))
    out.push({
      title: "Built for families",
      detail: "A single plan can cover the whole household under one sum insured.",
    });

  // Always surface the headline match score, and guarantee at least 3 points.
  out.unshift({
    title: `Overall match score ${score.total}/100`,
    detail: "A weighted blend of affordability, coverage, claim reliability and reputation.",
  });
  if (out.length < 3)
    out.push({
      title: "Well-rounded option",
      detail: "Balances cost and protection without major trade-offs.",
    });

  return out.slice(0, 5);
}

export interface Recommendation {
  policy: Policy;
  score: ScoreBreakdown;
  reasons: string[];
}

/** Top-N plans by match score, each with its reasons — for the recommended rail. */
export function buildRecommendations(
  policies: Policy[],
  scoreIndex: ScoreIndex,
  limit = 3,
): Recommendation[] {
  return [...policies]
    .sort(
      (a, b) =>
        scoreIndex[b.id].total - scoreIndex[a.id].total || b.rating - a.rating,
    )
    .slice(0, limit)
    .map((policy) => ({
      policy,
      score: scoreIndex[policy.id],
      reasons: recommendationReasons(policy, scoreIndex[policy.id]),
    }));
}
