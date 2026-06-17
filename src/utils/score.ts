/**
 * Match-score engine.
 *
 * Turns the four signals a buyer actually weighs — affordability, protection,
 * claim reliability and insurer reputation — into a single 0–100 "match score".
 *
 * Scores are computed *within each insurance type* so we compare like with like
 * (a ₹95/mo two-wheeler plan isn't judged against a ₹15L term-life cover). Each
 * signal is min-max normalised inside its type, blended with fixed weights, then
 * mapped onto a friendly 55–99 band — the same shape a real discovery product
 * would surface so users aren't shown alarming single-digit "scores".
 *
 * The whole module is pure: given the same catalogue it always returns the same
 * index, which keeps it cheap to memoise and trivial to reason about.
 */
import type { Policy } from "@/types/policy";

export interface ScoreBreakdown {
  /** Overall match score, 0–100. */
  total: number;
  /** Sub-scores (0–100) explaining the total. */
  affordability: number;
  coverage: number;
  reliability: number;
  reputation: number;
}

export type ScoreIndex = Record<string, ScoreBreakdown>;

const WEIGHTS = {
  affordability: 0.22,
  coverage: 0.3,
  reliability: 0.3,
  reputation: 0.18,
};

/** Min-max normalise to 0–1; when every value is equal, award full marks. */
function norm(value: number, min: number, max: number, invert = false): number {
  if (max === min) return 1;
  const t = (value - min) / (max - min);
  return invert ? 1 - t : t;
}

/** Map a 0–1 signal onto the presentational 55–99 band. */
function band(unit: number): number {
  return Math.round(55 + 44 * unit);
}

export function buildScoreIndex(policies: Policy[]): ScoreIndex {
  // Bucket by insurance type so normalisation is fair within a category.
  const byType = new Map<string, Policy[]>();
  for (const p of policies) {
    const list = byType.get(p.type);
    if (list) list.push(p);
    else byType.set(p.type, [p]);
  }

  const index: ScoreIndex = {};

  for (const group of byType.values()) {
    const premiums = group.map((p) => p.monthlyPremium);
    const covers = group.map((p) => p.coverage);
    const claims = group.map((p) => p.claimSettlementRatio);
    const ratings = group.map((p) => p.rating);
    // Log-scale reviews so a 10k vs 1k gap doesn't dwarf everything else.
    const buzz = group.map((p) => Math.log10(p.reviews + 1));

    const [minP, maxP] = [Math.min(...premiums), Math.max(...premiums)];
    const [minC, maxC] = [Math.min(...covers), Math.max(...covers)];
    const [minCl, maxCl] = [Math.min(...claims), Math.max(...claims)];
    const [minR, maxR] = [Math.min(...ratings), Math.max(...ratings)];
    const [minB, maxB] = [Math.min(...buzz), Math.max(...buzz)];

    for (const p of group) {
      const affordability = norm(p.monthlyPremium, minP, maxP, true); // lower is better
      const coverage = norm(p.coverage, minC, maxC);
      const reliability = norm(p.claimSettlementRatio, minCl, maxCl);
      const reputation =
        0.65 * norm(p.rating, minR, maxR) +
        0.35 * norm(Math.log10(p.reviews + 1), minB, maxB);

      const composite =
        WEIGHTS.affordability * affordability +
        WEIGHTS.coverage * coverage +
        WEIGHTS.reliability * reliability +
        WEIGHTS.reputation * reputation;

      index[p.id] = {
        total: band(composite),
        affordability: band(affordability),
        coverage: band(coverage),
        reliability: band(reliability),
        reputation: band(reputation),
      };
    }
  }

  return index;
}

export interface ScoreTone {
  label: string;
  /** Tailwind text class for the ring stroke / number. */
  ring: string;
  text: string;
  /** Tailwind classes for a soft chip. */
  chip: string;
}

/** Banded labels + palette so the same score reads consistently everywhere. */
export function scoreTone(total: number): ScoreTone {
  if (total >= 85) {
    return {
      label: "Excellent match",
      ring: "text-trust-500",
      text: "text-trust-700",
      chip: "bg-trust-50 text-trust-700 ring-trust-200",
    };
  }
  if (total >= 72) {
    return {
      label: "Strong match",
      ring: "text-brand-500",
      text: "text-brand-700",
      chip: "bg-brand-50 text-brand-700 ring-brand-200",
    };
  }
  return {
    label: "Fair match",
    ring: "text-amber-500",
    text: "text-amber-700",
    chip: "bg-amber-50 text-amber-700 ring-amber-200",
  };
}
