/**
 * Pure filtering & sorting logic for the policy catalogue.
 *
 * Kept free of React so it can be unit-tested in isolation and reused by the
 * `usePolicyFilters` hook without re-creating closures on every render.
 */
import type { Filters, Policy, SortOption } from "@/types/policy";
import type { ScoreIndex } from "./score";

/** True when a policy satisfies every active filter. */
export function matchesFilters(policy: Policy, filters: Filters): boolean {
  const { search, type, maxPremium, minCoverage, minClaimRatio } = filters;

  if (type !== "All" && policy.type !== type) return false;
  if (policy.monthlyPremium > maxPremium) return false;
  if (policy.coverage < minCoverage) return false;
  if (policy.claimSettlementRatio < minClaimRatio) return false;

  if (search.trim()) {
    const q = search.trim().toLowerCase();
    const haystack = `${policy.insurer} ${policy.planName} ${policy.type}`.toLowerCase();
    if (!haystack.includes(q)) return false;
  }

  return true;
}

// "best-match" depends on the score index and is handled separately below.
const COMPARATORS: Record<
  Exclude<SortOption, "best-match">,
  (a: Policy, b: Policy) => number
> = {
  "lowest-premium": (a, b) => a.monthlyPremium - b.monthlyPremium,
  "highest-coverage": (a, b) => b.coverage - a.coverage,
  "best-rated": (a, b) => b.rating - a.rating || b.reviews - a.reviews,
};

/** Filter then sort, never mutating the source array. */
export function filterAndSortPolicies(
  policies: Policy[],
  filters: Filters,
  sort: SortOption,
  scoreIndex: ScoreIndex,
): Policy[] {
  const filtered = policies.filter((p) => matchesFilters(p, filters));

  if (sort === "best-match") {
    return [...filtered].sort(
      (a, b) =>
        scoreIndex[b.id].total - scoreIndex[a.id].total || b.rating - a.rating,
    );
  }
  return [...filtered].sort(COMPARATORS[sort]);
}
