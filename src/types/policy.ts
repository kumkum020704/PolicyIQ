/**
 * Core domain types for AssureCompare.
 * These mirror the shape of data an insurance distribution platform would
 * receive from an underwriting / catalogue API.
 */

export type InsuranceType =
  | "Health"
  | "Term Life"
  | "Car"
  | "Two-Wheeler"
  | "Travel"
  | "Home";

export type PolicyTag = "Best Value" | "High Coverage" | "Family Plan" | "Top Rated" | "Budget Pick";

export interface PolicyDetails {
  benefits: string[];
  exclusions: string[];
  waitingPeriod: string;
  eligibility: string;
  documentsRequired: string[];
}

export interface Policy {
  id: string;
  insurer: string;
  /** Short uppercase code used for the insurer monogram avatar. */
  insurerCode: string;
  planName: string;
  type: InsuranceType;
  /** Monthly premium in INR. */
  monthlyPremium: number;
  /** Total sum assured / coverage in INR. */
  coverage: number;
  /** Claim settlement ratio as a percentage, e.g. 98.5. */
  claimSettlementRatio: number;
  /** Customer rating out of 5. */
  rating: number;
  /** Number of reviews backing the rating. */
  reviews: number;
  tags: PolicyTag[];
  details: PolicyDetails;
}

export interface Review {
  author: string;
  rating: number;
  date: string;
  title: string;
  body: string;
}

export interface Faq {
  question: string;
  answer: string;
}

export type SortOption =
  | "best-match"
  | "lowest-premium"
  | "highest-coverage"
  | "best-rated";

export interface Filters {
  search: string;
  type: InsuranceType | "All";
  maxPremium: number;
  minCoverage: number;
  minClaimRatio: number;
}
