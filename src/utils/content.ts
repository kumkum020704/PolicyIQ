/**
 * Derived long-form content for the policy detail page — reviews, FAQs and
 * "similar plans". Generated deterministically from the policy so the same plan
 * always renders the same content (stable across reloads, no Math.random()),
 * which keeps the demo realistic without bloating every record in the dataset.
 */
import type { Faq, InsuranceType, Policy, Review } from "@/types/policy";
import { POLICIES } from "@/data/policies";
import { formatINRCompact } from "./format";

/** Small deterministic string hash → non-negative integer. */
function hash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

const AUTHORS = [
  "Rohan Mehta",
  "Priya Nair",
  "Arjun Sharma",
  "Sneha Iyer",
  "Vikram Patel",
  "Ananya Rao",
  "Karthik Reddy",
  "Neha Gupta",
  "Aditya Joshi",
  "Meera Krishnan",
];

const TITLES = [
  "Smooth claim experience",
  "Great value for the premium",
  "Hassle-free onboarding",
  "Solid coverage, fair pricing",
  "Quick and transparent",
  "Reliable when it mattered",
];

const BODIES = [
  "The buying process was completely digital and took barely ten minutes. Documentation was clear and the support team responded fast.",
  "Filed a claim last quarter and it was settled without endless follow-ups. The network is wide and cashless worked as promised.",
  "Premiums are reasonable for the cover you get. No hidden loading at renewal, which is rare these days.",
  "Customer support actually understood my questions. Got a clear explanation of inclusions before I paid.",
  "Renewed for the third year running. Consistent service and the app makes tracking everything simple.",
];

/** 3–4 deterministic, plausible reviews for a policy. */
export function deriveReviews(policy: Policy): Review[] {
  const base = hash(policy.id);
  const count = 3 + (base % 2);
  const reviews: Review[] = [];
  for (let i = 0; i < count; i++) {
    const seed = base + i * 97;
    // Reviews cluster around the policy's own rating, ±0.5.
    const delta = ((seed % 3) - 1) * 0.5;
    const rating = Math.max(3, Math.min(5, Math.round((policy.rating + delta) * 2) / 2));
    const month = (seed % 12) + 1;
    const year = 2024 + (seed % 2);
    reviews.push({
      author: AUTHORS[(seed) % AUTHORS.length],
      rating,
      date: `${String(month).padStart(2, "0")}/${year}`,
      title: TITLES[(seed >> 2) % TITLES.length],
      body: BODIES[(seed >> 3) % BODIES.length],
    });
  }
  return reviews;
}

/** Type-aware FAQs plus a couple derived from the plan's own numbers. */
export function deriveFaqs(policy: Policy): Faq[] {
  const typeFaqs: Record<InsuranceType, Faq[]> = {
    Health: [
      {
        question: "Are pre-existing diseases covered?",
        answer:
          "Yes, after the stated waiting period. Declaring them honestly at purchase keeps your future claims smooth.",
      },
      {
        question: "Is cashless treatment available?",
        answer:
          "Cashless hospitalisation is available across the insurer's network hospitals; outside the network you can claim via reimbursement.",
      },
    ],
    "Term Life": [
      {
        question: "Can I increase my cover later?",
        answer:
          "Most term plans let you step up the sum assured at key life stages such as marriage or childbirth, subject to underwriting.",
      },
      {
        question: "What happens if I miss a premium?",
        answer:
          "You get a grace period (usually 15–30 days). Beyond that the policy lapses, but it can typically be revived within a few years.",
      },
    ],
    Car: [
      {
        question: "Is zero-depreciation included?",
        answer:
          "It is offered as an add-on. It ensures the full part cost is paid at claim time without deducting for depreciation.",
      },
      {
        question: "Will my No-Claim Bonus carry over?",
        answer:
          "Yes, an accumulated NCB transfers on renewal and even when you switch insurers, as long as you had no claims.",
      },
    ],
    "Two-Wheeler": [
      {
        question: "Is third-party cover mandatory?",
        answer:
          "Third-party liability is legally mandatory in India. This plan bundles it with own-damage cover for complete protection.",
      },
      {
        question: "How fast is claim intimation?",
        answer:
          "Claims can be intimated instantly through the app with a self-inspection flow for minor damages.",
      },
    ],
    Travel: [
      {
        question: "Does it cover trip cancellation?",
        answer:
          "Yes, eligible cancellations and delays are reimbursed as per the policy schedule, along with emergency medical cover abroad.",
      },
      {
        question: "Are pre-existing conditions covered overseas?",
        answer:
          "Emergencies arising from declared pre-existing conditions are covered up to the specified sub-limit.",
      },
    ],
    Home: [
      {
        question: "Does it cover both structure and contents?",
        answer:
          "Yes, you can insure the building structure and household contents together, including against fire and natural calamities.",
      },
      {
        question: "Is theft of belongings covered?",
        answer:
          "Burglary and theft of insured contents are covered up to the chosen sum insured, subject to the policy terms.",
      },
    ],
  };

  return [
    ...typeFaqs[policy.type],
    {
      question: "How much will I pay?",
      answer: `This plan is priced at ₹${policy.monthlyPremium.toLocaleString(
        "en-IN",
      )} per month for a sum assured of ${formatINRCompact(policy.coverage)}.`,
    },
    {
      question: "How reliable is the claim settlement?",
      answer: `${policy.insurer} settles ${policy.claimSettlementRatio}% of claims, which is among the stronger ratios in the ${policy.type.toLowerCase()} category.`,
    },
  ];
}

/** Up to `limit` other plans of the same type, best-rated first. */
export function similarPolicies(policy: Policy, limit = 3): Policy[] {
  return POLICIES.filter((p) => p.type === policy.type && p.id !== policy.id)
    .sort((a, b) => b.rating - a.rating)
    .slice(0, limit);
}
