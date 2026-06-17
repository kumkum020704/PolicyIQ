/** Plain-language definitions of common insurance jargon, shown in tooltips. */
export interface GlossaryEntry {
  term: string;
  definition: string;
}

export const GLOSSARY: Record<string, GlossaryEntry> = {
  premium: {
    term: "Premium",
    definition:
      "The amount you pay (monthly or yearly) to keep the policy active and your cover in force.",
  },
  coverage: {
    term: "Coverage / Sum Assured",
    definition:
      "The maximum amount the insurer will pay out. Also called the sum insured or sum assured.",
  },
  "claim settlement ratio": {
    term: "Claim Settlement Ratio",
    definition:
      "The percentage of claims an insurer paid out in a year. Higher is better — it signals reliability.",
  },
  "waiting period": {
    term: "Waiting Period",
    definition:
      "The time after buying before certain conditions are covered. Claims made during it may be rejected.",
  },
  "pre-existing disease": {
    term: "Pre-existing Disease",
    definition:
      "A health condition you had before the policy started. It's usually covered only after a waiting period.",
  },
  "no-claim bonus": {
    term: "No-Claim Bonus (NCB)",
    definition:
      "A reward — extra cover or a discount — for every claim-free year, carried forward on renewal.",
  },
  deductible: {
    term: "Deductible",
    definition:
      "The portion of a claim you pay yourself before the insurer pays the rest. A higher deductible lowers your premium.",
  },
  "network hospital": {
    term: "Network Hospital",
    definition:
      "A hospital tied up with the insurer where you can get cashless treatment without paying upfront.",
  },
  rider: {
    term: "Rider",
    definition:
      "An optional add-on (e.g. critical illness, accident cover) that extends a base policy for an extra premium.",
  },
  idv: {
    term: "IDV",
    definition:
      "Insured Declared Value — the current market value of a vehicle, and the maximum a motor policy pays on total loss.",
  },
};

export function lookupGlossary(key: string): GlossaryEntry | undefined {
  return GLOSSARY[key.toLowerCase()];
}
