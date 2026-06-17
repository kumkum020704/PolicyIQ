import type { Policy } from "@/types/policy";
import { formatINR, formatINRCompact, cn } from "@/utils/format";
import { scoreTone } from "@/utils/score";
import { TypePill, InsurerAvatar } from "./ui";
import { CloseIcon, CheckIcon } from "./icons";

interface CompareTableProps {
  policies: Policy[];
  /** Match score (0–100) keyed by policy id. */
  scores: Record<string, number>;
  onRemove: (id: string) => void;
  onView?: (policy: Policy) => void;
}

/** A comparison row. `best` picks the winning policy to highlight. */
type Row = {
  label: string;
  render: (p: Policy) => string;
  best?: (policies: Policy[]) => Policy | null;
};

/** Returns the policy holding the extreme value, or null on a tie / single column. */
function extreme(
  policies: Policy[],
  pick: (p: Policy) => number,
  direction: "max" | "min",
): Policy | null {
  if (policies.length < 2) return null;
  const sorted = [...policies].sort((a, b) =>
    direction === "max" ? pick(b) - pick(a) : pick(a) - pick(b),
  );
  // No highlight when the top two share the same value.
  if (pick(sorted[0]) === pick(sorted[1])) return null;
  return sorted[0];
}

const ROWS: Row[] = [
  { label: "Insurance type", render: (p) => p.type },
  {
    label: "Monthly premium",
    render: (p) => `${formatINR(p.monthlyPremium)}/mo`,
    best: (ps) => extreme(ps, (p) => p.monthlyPremium, "min"),
  },
  {
    label: "Coverage",
    render: (p) => formatINRCompact(p.coverage),
    best: (ps) => extreme(ps, (p) => p.coverage, "max"),
  },
  {
    label: "Claim settlement",
    render: (p) => `${p.claimSettlementRatio}%`,
    best: (ps) => extreme(ps, (p) => p.claimSettlementRatio, "max"),
  },
  {
    label: "Customer rating",
    render: (p) => `${p.rating.toFixed(1)} ★`,
    best: (ps) => extreme(ps, (p) => p.rating, "max"),
  },
  { label: "Reviews", render: (p) => p.reviews.toLocaleString("en-IN") },
  { label: "Waiting period", render: (p) => p.details.waitingPeriod },
  { label: "Eligibility", render: (p) => p.details.eligibility },
];

/**
 * Side-by-side comparison of up to three policies.
 * Highlights the best value in each comparable row.
 */
export function CompareTable({ policies, scores, onRemove, onView }: CompareTableProps) {
  // Pre-compute the winning policy id for each highlightable row.
  const bestByRow = ROWS.map((row) => row.best?.(policies)?.id ?? null);

  // Best match score across the selected set (for highlighting).
  const topScore = Math.max(...policies.map((p) => scores[p.id] ?? 0));
  const scoreLeader =
    policies.filter((p) => (scores[p.id] ?? 0) === topScore).length === 1
      ? topScore
      : null;

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-card scroll-slim">
      <table className="w-full min-w-[520px] border-collapse text-sm">
        <thead>
          <tr>
            <th className="w-32 border-b border-slate-100 bg-slate-50/80 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-ink-400">
              Plan
            </th>
            {policies.map((p) => (
              <th
                key={p.id}
                className="border-b border-l border-slate-100 px-4 py-3 align-top"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2 text-left">
                    <InsurerAvatar code={p.insurerCode} type={p.type} />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-ink-500">
                        {p.insurer}
                      </p>
                      <p className="truncate text-sm font-bold text-ink-900">
                        {p.planName}
                      </p>
                      <div className="mt-1">
                        <TypePill type={p.type} />
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => onRemove(p.id)}
                    aria-label={`Remove ${p.planName} from comparison`}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-ink-400 transition-colors hover:bg-slate-100 hover:text-rose-500"
                  >
                    <CloseIcon className="h-4 w-4" />
                  </button>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {/* Headline match-score row */}
          <tr>
            <th
              scope="row"
              className="border-b border-slate-100 bg-slate-50/60 px-4 py-3 text-left align-middle text-xs font-semibold uppercase tracking-wide text-ink-400"
            >
              Match score
            </th>
            {policies.map((p) => {
              const value = scores[p.id] ?? 0;
              const tone = scoreTone(value);
              const isLeader = scoreLeader !== null && value === scoreLeader;
              return (
                <td
                  key={p.id}
                  className={cn(
                    "border-b border-l border-slate-100 px-4 py-3 align-middle",
                    isLeader && "bg-trust-50/70",
                  )}
                >
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-sm font-bold ring-1 ring-inset",
                      tone.chip,
                    )}
                  >
                    {isLeader && <CheckIcon className="h-3.5 w-3.5" />}
                    {value}
                    <span className="text-[11px] font-medium opacity-70">/100</span>
                  </span>
                </td>
              );
            })}
          </tr>
          {ROWS.map((row, rowIdx) => (
            <tr key={row.label} className="even:bg-slate-50/40">
              <th
                scope="row"
                className="border-b border-slate-100 px-4 py-3 text-left align-top text-xs font-semibold uppercase tracking-wide text-ink-400"
              >
                {row.label}
              </th>
              {policies.map((p) => {
                const isBest = bestByRow[rowIdx] === p.id;
                return (
                  <td
                    key={p.id}
                    className={cn(
                      "border-b border-l border-slate-100 px-4 py-3 align-top",
                      isBest ? "bg-trust-50/70 font-bold text-trust-700" : "text-ink-700",
                    )}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {isBest && <CheckIcon className="h-3.5 w-3.5 shrink-0" />}
                      {row.render(p)}
                    </span>
                  </td>
                );
              })}
            </tr>
          ))}
          {onView && (
            <tr>
              <th scope="row" className="px-4 py-3" />
              {policies.map((p) => (
                <td key={p.id} className="border-l border-slate-100 px-4 py-3 align-top">
                  <button
                    onClick={() => onView(p)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-ink-700 transition-colors hover:border-brand-300 hover:text-brand-600"
                  >
                    View details
                  </button>
                </td>
              ))}
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
