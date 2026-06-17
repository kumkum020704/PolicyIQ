"use client";

import { memo } from "react";
import Link from "next/link";
import type { Policy } from "@/types/policy";
import type { Signal } from "@/utils/recommend";
import { formatINR, formatINRCompact, cn } from "@/utils/format";
import { SignalChip, TypePill, Rating, InsurerAvatar } from "./ui";
import { ScoreRing } from "./ScoreBadge";
import { SaveButton } from "./SaveButton";
import { CheckIcon, PlusIcon } from "./icons";

interface PolicyCardProps {
  policy: Policy;
  score: number;
  signals: Signal[];
  isSaved: boolean;
  isComparing: boolean;
  canCompare: boolean;
  onToggleSave: (id: string) => void;
  onToggleCompare: (id: string) => void;
}

function PolicyCardBase({
  policy,
  score,
  signals,
  isSaved,
  isComparing,
  canCompare,
  onToggleSave,
  onToggleCompare,
}: PolicyCardProps) {
  // When the tray is full the button stays clickable so the context can surface
  // a toast — it just reads as de-emphasised rather than hard-disabled.
  const atCapacity = !isComparing && !canCompare;

  return (
    <article
      className={cn(
        "group flex flex-col rounded-2xl border bg-white p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover",
        isComparing ? "border-brand-400 ring-1 ring-brand-300" : "border-slate-200/80",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <InsurerAvatar code={policy.insurerCode} type={policy.type} />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-ink-500">{policy.insurer}</p>
            <Link
              href={`/policy/${policy.id}`}
              className="block truncate text-base font-bold tracking-tight text-ink-900 transition-colors hover:text-brand-600"
            >
              {policy.planName}
            </Link>
            <div className="mt-1">
              <TypePill type={policy.type} />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <SaveButton saved={isSaved} onToggle={() => onToggleSave(policy.id)} />
          <ScoreRing score={score} />
        </div>
      </div>

      {signals.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {signals.map((signal) => (
            <SignalChip key={signal.label} signal={signal} />
          ))}
        </div>
      )}

      <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-slate-100 bg-slate-100 text-center">
        <div className="bg-white px-3 py-3">
          <dt className="text-[11px] font-medium uppercase tracking-wide text-ink-400">
            Premium / mo
          </dt>
          <dd className="mt-0.5 text-lg font-bold text-ink-900">
            {formatINR(policy.monthlyPremium)}
          </dd>
        </div>
        <div className="bg-white px-3 py-3">
          <dt className="text-[11px] font-medium uppercase tracking-wide text-ink-400">
            Coverage
          </dt>
          <dd className="mt-0.5 text-lg font-bold text-ink-900">
            {formatINRCompact(policy.coverage)}
          </dd>
        </div>
        <div className="bg-white px-3 py-3">
          <dt className="text-[11px] font-medium uppercase tracking-wide text-ink-400">
            Claim ratio
          </dt>
          <dd className="mt-0.5 text-sm font-semibold text-trust-600">
            {policy.claimSettlementRatio}%
          </dd>
        </div>
        <div className="bg-white px-3 py-3">
          <dt className="text-[11px] font-medium uppercase tracking-wide text-ink-400">
            Rating
          </dt>
          <dd className="mt-0.5 flex justify-center">
            <Rating value={policy.rating} reviews={policy.reviews} />
          </dd>
        </div>
      </dl>

      <div className="mt-4 flex items-center gap-2">
        <Link
          href={`/policy/${policy.id}`}
          className="flex-1 rounded-xl bg-brand-600 px-3 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-brand-700 active:bg-brand-800"
        >
          View Details
        </Link>
        <button
          onClick={() => onToggleCompare(policy.id)}
          aria-pressed={isComparing}
          aria-disabled={atCapacity}
          title={atCapacity ? "You can compare up to 3 plans" : undefined}
          className={cn(
            "flex items-center gap-1.5 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors",
            isComparing
              ? "border-brand-600 bg-brand-50 text-brand-700 hover:bg-brand-100"
              : atCapacity
                ? "border-slate-200 text-ink-400 hover:border-slate-300"
                : "border-slate-200 text-ink-700 hover:border-brand-300 hover:text-brand-600",
          )}
        >
          {isComparing ? (
            <>
              <CheckIcon className="h-4 w-4" /> Added
            </>
          ) : (
            <>
              <PlusIcon className="h-4 w-4" /> Compare
            </>
          )}
        </button>
      </div>
    </article>
  );
}

// Cards re-render only when their own props change — important while the
// compare / saved selection updates across a large grid.
export const PolicyCard = memo(PolicyCardBase);
