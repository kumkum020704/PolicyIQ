"use client";

import { useRef } from "react";
import type { Policy } from "@/types/policy";
import { MAX_COMPARE } from "@/utils/constants";
import { cn } from "@/utils/format";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { CompareTable } from "./CompareTable";
import { CompareInsights } from "./CompareInsights";
import { CloseIcon, LayersIcon } from "./icons";

interface CompareDrawerProps {
  open: boolean;
  policies: Policy[];
  /** Match score (0–100) keyed by policy id. */
  scores: Record<string, number>;
  onClose: () => void;
  onRemove: (id: string) => void;
  onClear: () => void;
  onView: (policy: Policy) => void;
}

export function CompareDrawer({
  open,
  policies,
  scores,
  onClose,
  onRemove,
  onClear,
  onView,
}: CompareDrawerProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  // Focus trap + Esc + scroll lock + focus restore.
  useFocusTrap(panelRef, open, onClose);

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 transition-opacity duration-200",
        open ? "opacity-100" : "pointer-events-none opacity-0",
      )}
      aria-hidden={!open}
    >
      <div className="absolute inset-0 bg-ink-900/40 backdrop-blur-sm" onClick={onClose} />

      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="compare-drawer-title"
        tabIndex={-1}
        className={cn(
          "absolute right-0 top-0 flex h-full w-full max-w-3xl flex-col bg-slate-50 shadow-drawer outline-none transition-transform duration-300 ease-out",
          open ? "translate-x-0" : "translate-x-full",
        )}
      >
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <LayersIcon className="h-5 w-5" />
            </span>
            <div>
              <h2 id="compare-drawer-title" className="text-sm font-bold text-ink-900">
                Compare plans
              </h2>
              <p className="text-xs text-ink-400">
                {policies.length} of {MAX_COMPARE} selected
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {policies.length > 0 && (
              <button
                onClick={onClear}
                className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-ink-500 transition-colors hover:bg-slate-100 hover:text-ink-900"
              >
                Clear all
              </button>
            )}
            <button
              onClick={onClose}
              aria-label="Close comparison"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-500 transition-colors hover:bg-slate-100 hover:text-ink-900"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          </div>
        </header>

        <div className="scroll-slim flex-1 overflow-auto p-5">
          {policies.length === 0 ? (
            <CompareEmpty />
          ) : (
            <>
              <CompareInsights policies={policies} />
              <p className="mb-4 inline-flex items-center gap-1.5 rounded-lg bg-trust-50 px-3 py-1.5 text-xs font-medium text-trust-700">
                <span className="h-1.5 w-1.5 rounded-full bg-trust-500" />
                Highlighted cells show the best value in each row
              </p>
              <CompareTable
                policies={policies}
                scores={scores}
                onRemove={onRemove}
                onView={onView}
              />
            </>
          )}
        </div>
      </aside>
    </div>
  );
}

function CompareEmpty() {
  return (
    <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/60 p-10 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-ink-400">
        <LayersIcon className="h-7 w-7" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-ink-900">
        Nothing to compare yet
      </h3>
      <p className="mt-1 max-w-xs text-sm text-ink-500">
        Add up to {MAX_COMPARE} plans using the{" "}
        <span className="font-medium text-brand-600">Compare</span> button on any card to
        see them side by side.
      </p>
    </div>
  );
}
