"use client";

import type { Policy } from "@/types/policy";
import type { Signal } from "@/utils/recommend";
import { useApp } from "@/context/AppContext";
import { formatINR, formatINRCompact, cn } from "@/utils/format";
import { SignalChip, TypePill, Rating, InsurerAvatar } from "./ui";
import { ScoreRing } from "./ScoreBadge";
import { SaveButton } from "./SaveButton";
import { CheckIcon, PlusIcon } from "./icons";

interface PolicyHeaderProps {
  policy: Policy;
  score: number;
  signals: Signal[];
}

export function PolicyHeader({ policy, score, signals }: PolicyHeaderProps) {
  const { isSaved, toggleSave, isComparing, compareFull, toggleCompare } = useApp();
  const comparing = isComparing(policy.id);
  const atCapacity = !comparing && compareFull;

  return (
    <section className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card sm:p-8">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-brand-100/50 blur-3xl"
      />
      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="flex items-start gap-4">
            <InsurerAvatar code={policy.insurerCode} type={policy.type} />
            <div className="min-w-0">
              <p className="text-sm font-medium text-ink-500">{policy.insurer}</p>
              <h1 className="text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
                {policy.planName}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <TypePill type={policy.type} />
                <Rating value={policy.rating} reviews={policy.reviews} />
              </div>
            </div>
          </div>

          {signals.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {signals.map((s) => (
                <SignalChip key={s.label} signal={s} />
              ))}
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <button className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-700 active:bg-brand-800">
              Get this plan
            </button>
            <SaveButton variant="pill" saved={isSaved(policy.id)} onToggle={() => toggleSave(policy.id)} />
            <button
              onClick={() => toggleCompare(policy.id)}
              aria-pressed={comparing}
              aria-disabled={atCapacity}
              title={atCapacity ? "You can compare up to 3 plans" : undefined}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors",
                comparing
                  ? "border-brand-600 bg-brand-50 text-brand-700"
                  : "border-slate-200 text-ink-700 hover:border-brand-300 hover:text-brand-600",
              )}
            >
              {comparing ? <CheckIcon className="h-4 w-4" /> : <PlusIcon className="h-4 w-4" />}
              {comparing ? "Comparing" : "Compare"}
            </button>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-5 rounded-2xl bg-slate-50 p-5 ring-1 ring-inset ring-slate-100">
          <ScoreRing score={score} size={84} stroke={7} />
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3">
            <Metric label="Premium" value={`${formatINR(policy.monthlyPremium)}/mo`} />
            <Metric label="Coverage" value={formatINRCompact(policy.coverage)} />
            <Metric label="Claim ratio" value={`${policy.claimSettlementRatio}%`} accent />
            <Metric label="Waiting" value={shortWaiting(policy.details.waitingPeriod)} />
          </dl>
        </div>
      </div>
    </section>
  );
}

function Metric({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div>
      <dt className="text-[11px] font-medium uppercase tracking-wide text-ink-400">{label}</dt>
      <dd className={cn("mt-0.5 text-sm font-bold", accent ? "text-trust-600" : "text-ink-900")}>
        {value}
      </dd>
    </div>
  );
}

/** Trim the long waiting-period sentence to its leading clause for the metric. */
function shortWaiting(text: string): string {
  const first = text.split(";")[0].trim();
  return first.length > 22 ? `${first.slice(0, 22)}…` : first;
}
