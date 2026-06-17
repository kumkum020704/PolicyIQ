"use client";

import type { Policy } from "@/types/policy";
import { MAX_COMPARE } from "@/utils/constants";
import { cn } from "@/utils/format";
import { CloseIcon, LayersIcon } from "./icons";
import { InsurerAvatar } from "./ui";

interface CompareBarProps {
  selected: Policy[];
  onOpen: () => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}

/**
 * Sticky bottom bar that appears once at least one plan is selected. It mirrors
 * the floating "compare tray" pattern used by e-commerce comparison flows.
 */
export function CompareBar({ selected, onOpen, onRemove, onClear }: CompareBarProps) {
  const visible = selected.length > 0;

  return (
    <div
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 px-4 pb-4 transition-all duration-300",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0",
      )}
    >
      <div
        className={cn(
          "mx-auto flex max-w-3xl items-center gap-3 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-card-hover backdrop-blur",
          visible && "animate-tray-up",
        )}
      >
        <div className="hidden shrink-0 items-center gap-2 pl-1 sm:flex">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
            <LayersIcon className="h-5 w-5" />
          </span>
          <p className="text-sm font-semibold text-ink-900">
            Compare
            <span className="ml-1 text-ink-400">
              {selected.length}/{MAX_COMPARE}
            </span>
          </p>
        </div>

        {/* Selected chips */}
        <ul className="flex flex-1 items-center gap-2 overflow-x-auto">
          {selected.map((p) => (
            <li
              key={p.id}
              className="flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-white py-1 pl-1 pr-2"
            >
              <InsurerAvatar code={p.insurerCode} type={p.type} />
              <span className="max-w-[8rem] truncate text-xs font-semibold text-ink-900">
                {p.planName}
              </span>
              <button
                onClick={() => onRemove(p.id)}
                aria-label={`Remove ${p.planName}`}
                className="flex h-6 w-6 items-center justify-center rounded-md text-ink-400 transition-colors hover:bg-slate-100 hover:text-rose-500"
              >
                <CloseIcon className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>

        <div className="flex shrink-0 items-center gap-2">
          <button
            onClick={onClear}
            className="hidden rounded-xl px-3 py-2.5 text-sm font-semibold text-ink-500 transition-colors hover:bg-slate-100 hover:text-ink-900 sm:block"
          >
            Clear
          </button>
          <button
            onClick={onOpen}
            disabled={selected.length < 2}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-colors",
              selected.length < 2
                ? "cursor-not-allowed bg-slate-300"
                : "bg-brand-600 hover:bg-brand-700",
            )}
            title={selected.length < 2 ? "Select at least 2 plans to compare" : undefined}
          >
            Compare
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-white/25 px-1 text-xs font-bold tabular-nums">
              {selected.length}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
