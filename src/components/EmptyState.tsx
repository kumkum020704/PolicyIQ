import { InboxIcon, SearchIcon, SlidersIcon } from "./icons";

interface EmptyStateProps {
  title?: string;
  message?: string;
  onReset?: () => void;
}

const TIPS = [
  { icon: SlidersIcon, text: "Widen your premium or coverage range" },
  { icon: SearchIcon, text: "Check the spelling of the insurer or plan" },
];

export function EmptyState({
  title = "No plans match your filters",
  message = "We couldn't find a plan for this exact combination. Loosen a filter or two and we'll surface more options.",
  onReset,
}: EmptyStateProps) {
  return (
    <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-slate-300 bg-white/70 px-6 py-14 text-center">
      {/* Soft accent glow for a less flat empty state. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-16 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full bg-brand-100/50 blur-3xl"
      />

      <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-50 to-trust-50 text-brand-500 ring-1 ring-inset ring-brand-100">
        <InboxIcon className="h-8 w-8" />
      </div>

      <h3 className="relative mt-5 text-lg font-bold tracking-tight text-ink-900">{title}</h3>
      <p className="relative mt-1.5 max-w-sm text-sm text-ink-500">{message}</p>

      <ul className="relative mt-5 flex flex-col gap-2 sm:flex-row sm:gap-3">
        {TIPS.map(({ icon: Icon, text }) => (
          <li
            key={text}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-ink-600"
          >
            <Icon className="h-3.5 w-3.5 text-brand-500" />
            {text}
          </li>
        ))}
      </ul>

      {onReset && (
        <button
          onClick={onReset}
          className="relative mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700"
        >
          <SlidersIcon className="h-4 w-4" />
          Reset all filters
        </button>
      )}
    </div>
  );
}
