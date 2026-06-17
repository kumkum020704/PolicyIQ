/**
 * Frontend-only premium estimator. Scales a plan's base monthly premium by the
 * usual underwriting levers — age, chosen cover and family size — so the detail
 * page can show a live "what would I pay" estimate without any backend.
 *
 * The model is intentionally simple and transparent (multiplicative factors),
 * not an actuarial table — it's a product demo, clearly labelled as an estimate.
 */
import type { Policy } from "@/types/policy";

export interface PremiumInputs {
  age: number;
  /** Desired cover in INR. */
  coverage: number;
  /** Number of members on the plan (1–6). */
  familySize: number;
}

/** Age loading: cheap when young, steeper past 45 (mirrors real health pricing). */
function ageFactor(age: number): number {
  if (age <= 25) return 0.85;
  if (age <= 35) return 1;
  if (age <= 45) return 1.25;
  if (age <= 55) return 1.6;
  if (age <= 65) return 2.1;
  return 2.6;
}

/** Each additional member adds a declining marginal cost (family discount). */
function familyFactor(size: number): number {
  const members = Math.max(1, size);
  return 1 + (members - 1) * 0.55;
}

export function estimatePremium(policy: Policy, inputs: PremiumInputs): number {
  const coverageFactor = inputs.coverage / policy.coverage;
  const raw =
    policy.monthlyPremium *
    ageFactor(inputs.age) *
    Math.sqrt(Math.max(0.25, coverageFactor)) * // cover scales sub-linearly
    familyFactor(inputs.familySize);

  // Round to a tidy ₹10 for a quote-like feel.
  return Math.max(policy.monthlyPremium * 0.5, Math.round(raw / 10) * 10);
}

/** Sensible default inputs seeded from the plan itself. */
export function defaultInputs(policy: Policy): PremiumInputs {
  return { age: 30, coverage: policy.coverage, familySize: 1 };
}
