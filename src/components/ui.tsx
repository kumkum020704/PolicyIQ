/** Small shared presentational primitives reused across the app. */
import type { PolicyTag, InsuranceType } from "@/types/policy";
import type { Signal, SignalTone } from "@/utils/recommend";
import { StarIcon } from "./icons";
import { cn } from "@/utils/format";

const TAG_STYLES: Record<PolicyTag, string> = {
  "Best Value": "bg-trust-50 text-trust-700 ring-trust-200",
  "High Coverage": "bg-brand-50 text-brand-700 ring-brand-200",
  "Family Plan": "bg-violet-50 text-violet-700 ring-violet-200",
  "Top Rated": "bg-amber-50 text-amber-700 ring-amber-200",
  "Budget Pick": "bg-sky-50 text-sky-700 ring-sky-200",
};

export function Tag({ tag }: { tag: PolicyTag }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
        TAG_STYLES[tag],
      )}
    >
      {tag}
    </span>
  );
}

const SIGNAL_STYLES: Record<SignalTone, string> = {
  trust: "bg-trust-50 text-trust-700 ring-trust-200",
  brand: "bg-brand-50 text-brand-700 ring-brand-200",
  violet: "bg-violet-50 text-violet-700 ring-violet-200",
  amber: "bg-amber-50 text-amber-700 ring-amber-200",
};

/** Derived, data-driven badge (e.g. "Low Premium", "Fast Claims"). */
export function SignalChip({ signal }: { signal: Signal }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset",
        SIGNAL_STYLES[signal.tone],
      )}
    >
      {signal.label}
    </span>
  );
}

const TYPE_STYLES: Record<InsuranceType, string> = {
  Health: "bg-trust-500",
  "Term Life": "bg-brand-600",
  Car: "bg-indigo-500",
  "Two-Wheeler": "bg-sky-500",
  Travel: "bg-amber-500",
  Home: "bg-rose-500",
};

export function TypePill({ type }: { type: InsuranceType }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-500">
      <span className={cn("h-2 w-2 rounded-full", TYPE_STYLES[type])} aria-hidden />
      {type}
    </span>
  );
}

export function Rating({ value, reviews }: { value: number; reviews?: number }) {
  return (
    <div className="flex items-center gap-1">
      <StarIcon className="h-4 w-4 text-amber-400" />
      <span className="text-sm font-semibold text-ink-900">{value.toFixed(1)}</span>
      {reviews !== undefined && (
        <span className="text-xs text-ink-400">({reviews.toLocaleString("en-IN")})</span>
      )}
    </div>
  );
}

/** Monogram avatar standing in for the insurer's logo. */
export function InsurerAvatar({
  code,
  type,
}: {
  code: string;
  type: InsuranceType;
}) {
  return (
    <div
      className={cn(
        "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xs font-bold tracking-tight text-white shadow-sm",
        TYPE_STYLES[type],
      )}
      aria-hidden
    >
      {code}
    </div>
  );
}
