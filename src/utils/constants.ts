import type { InsuranceType, SortOption, Filters } from "@/types/policy";

export const INSURANCE_TYPES: Array<InsuranceType | "All"> = [
  "All",
  "Health",
  "Term Life",
  "Car",
  "Two-Wheeler",
  "Travel",
  "Home",
];

export const SORT_OPTIONS: Array<{ value: SortOption; label: string }> = [
  { value: "best-match", label: "Best Match" },
  { value: "lowest-premium", label: "Lowest Premium" },
  { value: "highest-coverage", label: "Highest Coverage" },
  { value: "best-rated", label: "Best Rated" },
];

/** Upper bound for the premium slider (monthly INR). */
export const PREMIUM_CEILING = 1500;

/** Upper bound for the coverage slider (INR). */
export const COVERAGE_CEILING = 15000000;

export const MAX_COMPARE = 3;

export const DEFAULT_FILTERS: Filters = {
  search: "",
  type: "All",
  maxPremium: PREMIUM_CEILING,
  minCoverage: 0,
  minClaimRatio: 0,
};
