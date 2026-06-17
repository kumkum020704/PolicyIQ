/**
 * Frontend-only recommendation engine for the "Find My Ideal Plan" wizard.
 *
 * Turns the user's answers into a tailored 0–100 match score per policy by
 * blending budget fit, coverage fit, claim reliability, customer rating and
 * how well the plan's category matches the user's stated needs. Pure and
 * deterministic — no backend, no randomness.
 */
import type { InsuranceType, Policy } from "@/types/policy";
import { POLICIES } from "@/data/policies";
import { SCORE_INDEX } from "./catalogue";
import { formatINR, formatINRCompact } from "./format";

export type FamilyStage = "single" | "couple" | "family" | "multigen";
export type CoverageNeed = "essential" | "balanced" | "comprehensive";
export type Lifestyle = "traveller" | "vehicle" | "homeowner" | "health";

export interface WizardAnswers {
  age: number;
  family: FamilyStage;
  budget: number;
  coverage: CoverageNeed;
  conditions: "yes" | "no";
  lifestyle: Lifestyle[];
}

export const DEFAULT_ANSWERS: WizardAnswers = {
  age: 30,
  family: "couple",
  budget: 1000,
  coverage: "balanced",
  conditions: "no",
  lifestyle: [],
};

const COVERAGE_TARGET: Record<CoverageNeed, number> = {
  essential: 500000,
  balanced: 2500000,
  comprehensive: 10000000,
};

/** Insurance categories the answers point towards. */
function preferredTypes(a: WizardAnswers): Set<InsuranceType> {
  const set = new Set<InsuranceType>(["Health"]);
  if (a.family !== "single" || a.conditions === "yes" || a.lifestyle.includes("health"))
    set.add("Health");
  if (a.family !== "single" || a.age >= 28) set.add("Term Life");
  if (a.lifestyle.includes("vehicle")) {
    set.add("Car");
    set.add("Two-Wheeler");
  }
  if (a.lifestyle.includes("traveller")) set.add("Travel");
  if (a.lifestyle.includes("homeowner")) set.add("Home");
  return set;
}

function clamp(n: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, n));
}

export interface WizardMatch {
  policy: Policy;
  score: number;
  reasons: string[];
}

export function recommendForAnswers(answers: WizardAnswers, limit = 3): WizardMatch[] {
  const preferred = preferredTypes(answers);
  const target = COVERAGE_TARGET[answers.coverage];

  const scored = POLICIES.map((policy): WizardMatch => {
    // Budget fit: full marks within budget, penalised 2× for overage.
    const overage = (policy.monthlyPremium - answers.budget) / answers.budget;
    const budgetFit = policy.monthlyPremium <= answers.budget ? 100 : clamp(100 - overage * 200);

    const coverageFit = clamp((policy.coverage / target) * 100);
    const claim = clamp((policy.claimSettlementRatio - 90) * 10); // 90→0, 100→100
    const rating = clamp((policy.rating / 5) * 100);
    const affinity = preferred.has(policy.type) ? 100 : 50;

    const total = Math.round(
      0.3 * budgetFit +
        0.22 * coverageFit +
        0.2 * claim +
        0.13 * rating +
        0.15 * affinity,
    );

    return { policy, score: clamp(total), reasons: buildReasons(policy, answers, preferred) };
  });

  return scored
    .sort(
      (a, b) =>
        b.score - a.score ||
        SCORE_INDEX[b.policy.id].total - SCORE_INDEX[a.policy.id].total,
    )
    .slice(0, limit);
}

function buildReasons(
  policy: Policy,
  answers: WizardAnswers,
  preferred: Set<InsuranceType>,
): string[] {
  const reasons: string[] = [];

  if (policy.monthlyPremium <= answers.budget)
    reasons.push(`Fits your ${formatINR(answers.budget)}/mo budget`);
  if (preferred.has(policy.type))
    reasons.push(`Matches your need for ${policy.type.toLowerCase()} cover`);
  if (answers.family !== "single" && policy.tags.includes("Family Plan"))
    reasons.push("Built to cover the whole family");
  if (answers.conditions === "yes" && policy.claimSettlementRatio >= 97)
    reasons.push(`Reliable claims for ongoing care (${policy.claimSettlementRatio}%)`);
  if (answers.coverage === "comprehensive" && policy.coverage >= 5000000)
    reasons.push(`Generous cover of ${formatINRCompact(policy.coverage)}`);
  if (reasons.length === 0)
    reasons.push("A strong all-round match across cost, cover and claims");

  return reasons.slice(0, 3);
}
