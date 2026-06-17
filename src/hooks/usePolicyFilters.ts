import { useMemo } from "react";
import type { Filters, Policy, SortOption } from "@/types/policy";
import type { ScoreIndex } from "@/utils/score";
import { filterAndSortPolicies } from "@/utils/filter";

/**
 * Memoised filter + sort over the catalogue. The work only re-runs when an
 * input that actually affects the result changes — keeping the card grid from
 * recomputing on unrelated state updates (e.g. opening the compare drawer).
 */
export function usePolicyFilters(
  policies: Policy[],
  filters: Filters,
  sort: SortOption,
  scoreIndex: ScoreIndex,
): Policy[] {
  return useMemo(
    () => filterAndSortPolicies(policies, filters, sort, scoreIndex),
    [policies, filters, sort, scoreIndex],
  );
}
