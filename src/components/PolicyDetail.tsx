"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Policy } from "@/types/policy";
import { useApp } from "@/context/AppContext";
import { SCORE_INDEX, SIGNALS_BY_ID } from "@/utils/catalogue";
import { getClaimProcess } from "@/utils/claim";
import { deriveFaqs, deriveReviews, similarPolicies } from "@/utils/content";
import { cn } from "@/utils/format";
import { Card } from "./ui/Card";
import { PolicyHeader } from "./PolicyHeader";
import { PolicyGrid } from "./PolicyGrid";
import { WhyThisPlan } from "./WhyThisPlan";
import { LifecycleTimeline } from "./LifecycleTimeline";
import { PremiumCalculator } from "./PremiumCalculator";
import { GlossaryTerm } from "./GlossaryTerm";
import { ScoreBar } from "./ScoreBadge";
import { StarIcon, CheckIcon, AlertIcon, ChevronDownIcon, ArrowLeftIcon } from "./icons";

export function PolicyDetail({ policy }: { policy: Policy }) {
  const { addRecentlyViewed } = useApp();
  const breakdown = SCORE_INDEX[policy.id];

  // Record the visit for "recently viewed" once per policy.
  useEffect(() => {
    addRecentlyViewed(policy.id);
  }, [policy.id, addRecentlyViewed]);

  const reviews = deriveReviews(policy);
  const faqs = deriveFaqs(policy);
  const similar = similarPolicies(policy, 3);
  const claimSteps = getClaimProcess(policy.type);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <Link
        href="/"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 transition-colors hover:text-brand-600"
      >
        <ArrowLeftIcon className="h-4 w-4" /> Back to plans
      </Link>

      <PolicyHeader policy={policy} score={breakdown.total} signals={SIGNALS_BY_ID[policy.id]} />

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <WhyThisPlan policy={policy} score={breakdown} />

          <Card title="Key benefits">
            <ul className="space-y-2.5">
              {policy.details.benefits.map((b) => (
                <li key={b} className="flex gap-2.5 text-sm text-ink-700">
                  <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-trust-500" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card title="What's not covered">
            <ul className="space-y-2.5">
              {policy.details.exclusions.map((e) => (
                <li key={e} className="flex gap-2.5 text-sm text-ink-700">
                  <AlertIcon className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  <span>{e}</span>
                </li>
              ))}
            </ul>
          </Card>

          <PremiumCalculator policy={policy} />

          <LifecycleTimeline policy={policy} />

          <Card title="How to claim">
            <div className="mb-4 flex items-center gap-2 rounded-xl bg-trust-50 px-3 py-2 ring-1 ring-inset ring-trust-100">
              <CheckIcon className="h-4 w-4 shrink-0 text-trust-600" />
              <p className="text-xs text-trust-700">
                <span className="font-bold">{policy.claimSettlementRatio}%</span>{" "}
                <GlossaryTerm termKey="claim settlement ratio" className="!text-trust-700">
                  claim settlement ratio
                </GlossaryTerm>{" "}
                — among the most reliable in its category.
              </p>
            </div>
            <ol className="space-y-3">
              {claimSteps.map((step, i) => (
                <li key={step} className="flex gap-3 text-sm text-ink-700">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-700">
                    {i + 1}
                  </span>
                  <span className="pt-0.5">{step}</span>
                </li>
              ))}
            </ol>
          </Card>

          <Card title="Frequently asked questions">
            <FaqList faqs={faqs} />
          </Card>

          <Card title={`Customer reviews (${policy.reviews.toLocaleString("en-IN")})`}>
            <div className="space-y-4">
              {reviews.map((r) => (
                <div key={`${r.author}-${r.date}`} className="border-b border-slate-100 pb-4 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-700">
                        {r.author.split(" ").map((w) => w[0]).join("")}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-ink-900">{r.author}</p>
                        <p className="text-[11px] text-ink-500">{r.date}</p>
                      </div>
                    </div>
                    <span className="flex items-center gap-1 text-sm font-semibold text-ink-900">
                      <StarIcon className="h-4 w-4 text-amber-400" />
                      {r.rating.toFixed(1)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-ink-900">{r.title}</p>
                  <p className="mt-0.5 text-sm text-ink-600">{r.body}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Sticky aside */}
        <aside className="space-y-6 lg:sticky lg:top-20 lg:self-start">
          <Card title="Match score">
            <div className="space-y-3">
              <ScoreBar label="Affordability" value={breakdown.affordability} />
              <ScoreBar label="Coverage" value={breakdown.coverage} />
              <ScoreBar label="Claim reliability" value={breakdown.reliability} />
              <ScoreBar label="Reputation" value={breakdown.reputation} />
            </div>
          </Card>

          <Card title="Eligibility">
            <p className="text-sm text-ink-700">{policy.details.eligibility}</p>
            <p className="mt-3 text-[11px] font-bold uppercase tracking-wide text-ink-500">
              <GlossaryTerm termKey="waiting period">Waiting period</GlossaryTerm>
            </p>
            <p className="mt-1 text-sm text-ink-700">{policy.details.waitingPeriod}</p>
          </Card>

          <Card title="Documents required">
            <ul className="space-y-2">
              {policy.details.documentsRequired.map((d) => (
                <li key={d} className="flex items-start gap-2 text-sm text-ink-700">
                  <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                  {d}
                </li>
              ))}
            </ul>
          </Card>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-lg font-bold tracking-tight text-ink-900">Similar plans</h2>
          <PolicyGrid policies={similar} />
        </section>
      )}
    </div>
  );
}

function FaqList({ faqs }: { faqs: { question: string; answer: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="divide-y divide-slate-100">
      {faqs.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={f.question} className="py-1">
            <button
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-3 py-3 text-left"
            >
              <span className="text-sm font-semibold text-ink-900">{f.question}</span>
              <ChevronDownIcon
                className={cn(
                  "h-4 w-4 shrink-0 text-ink-400 transition-transform",
                  isOpen && "rotate-180",
                )}
              />
            </button>
            {isOpen && <p className="pb-3 text-sm text-ink-600">{f.answer}</p>}
          </div>
        );
      })}
    </div>
  );
}
