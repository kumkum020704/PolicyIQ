"use client";

import Link from "next/link";
import type { Policy } from "@/types/policy";
import { useApp } from "@/context/AppContext";
import { formatINR, formatINRCompact, cn } from "@/utils/format";
import { TypePill, InsurerAvatar } from "./ui";
import { ScoreRing } from "./ScoreBadge";
import { SaveButton } from "./SaveButton";
import { CheckIcon, PlusIcon } from "./icons";

interface RecommendationCardProps {
  policy: Policy;
  /** Match score 0–100. */
  score: number;
  reasons: string[];
  rank?: number;
  /** Called when the user navigates away (e.g. to close a hosting modal). */
  onNavigate?: () => void;
}

/** Rich recommendation card with the match score and the reasons behind it. */
export function RecommendationCard({
  policy,
  score,
  reasons,
  rank,
  onNavigate,
}: RecommendationCardProps) {
  const { isSaved, toggleSave, isComparing, compareFull, toggleCompare } = useApp();
  const comparing = isComparing(policy.id);
  const atCapacity = !comparing && compareFull;

  return (
    <article className="flex flex-col rounded-2xl border border-brand-100 bg-gradient-to-b from-brand-50/40 to-white p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <InsurerAvatar code={policy.insurerCode} type={policy.type} />
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-brand-700">
              {rank !== undefined && (
                <span className="rounded bg-brand-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  #{rank}
                </span>
              )}
              {policy.insurer}
            </p>
            <Link
              href={`/policy/${policy.id}`}
              onClick={onNavigate}
              className="mt-1 block truncate text-base font-bold tracking-tight text-ink-900 hover:text-brand-600"
            >
              {policy.planName}
            </Link>
            <div className="mt-1">
              <TypePill type={policy.type} />
            </div>
          </div>
        </div>
        <ScoreRing score={score} />
      </div>

      <div className="mt-4 rounded-xl bg-white/70 p-3 ring-1 ring-inset ring-slate-100">
        <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-ink-400">
          Why we recommend it
        </p>
        <ul className="space-y-1.5">
          {reasons.map((reason) => (
            <li key={reason} className="flex items-start gap-2 text-xs text-ink-700">
              <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-trust-500" />
              <span>{reason}</span>
            </li>
          ))}
        </ul>
      </div>

      <dl className="mt-3 flex items-center justify-between px-1">
        <div>
          <dt className="text-[10px] font-medium uppercase tracking-wide text-ink-400">Premium</dt>
          <dd className="text-sm font-bold text-ink-900">{formatINR(policy.monthlyPremium)}/mo</dd>
        </div>
        <div className="text-right">
          <dt className="text-[10px] font-medium uppercase tracking-wide text-ink-400">Coverage</dt>
          <dd className="text-sm font-bold text-ink-900">{formatINRCompact(policy.coverage)}</dd>
        </div>
      </dl>

      <div className="mt-4 flex items-center gap-2">
        <Link
          href={`/policy/${policy.id}`}
          onClick={onNavigate}
          className="flex-1 rounded-xl bg-brand-600 px-3 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-brand-700 active:bg-brand-800"
        >
          View Details
        </Link>
        <SaveButton saved={isSaved(policy.id)} onToggle={() => toggleSave(policy.id)} />
        <button
          onClick={() => toggleCompare(policy.id)}
          aria-pressed={comparing}
          aria-disabled={atCapacity}
          title={atCapacity ? "You can compare up to 3 plans" : "Add to compare"}
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-lg border transition-colors",
            comparing
              ? "border-brand-600 bg-brand-50 text-brand-700"
              : "border-slate-200 text-ink-600 hover:border-brand-300 hover:text-brand-600",
          )}
        >
          {comparing ? <CheckIcon className="h-4 w-4" /> : <PlusIcon className="h-4 w-4" />}
        </button>
      </div>
    </article>
  );
}
