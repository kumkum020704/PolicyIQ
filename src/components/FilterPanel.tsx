"use client";

import type { Filters, InsuranceType } from "@/types/policy";
import {
  INSURANCE_TYPES,
  PREMIUM_CEILING,
  COVERAGE_CEILING,
} from "@/utils/constants";
import { formatINR, formatINRCompact, cn } from "@/utils/format";
import { SlidersIcon } from "./icons";

interface FilterPanelProps {
  filters: Filters;
  onChange: (patch: Partial<Filters>) => void;
  onReset: () => void;
  resultCount: number;
  isDirty: boolean;
}

export function FilterPanel({
  filters,
  onChange,
  onReset,
  resultCount,
  isDirty,
}: FilterPanelProps) {
  return (
    <aside className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SlidersIcon className="h-5 w-5 text-brand-600" />
          <h2 className="text-sm font-semibold text-ink-900">Filters</h2>
        </div>
        <button
          onClick={onReset}
          disabled={!isDirty}
          className={cn(
            "text-xs font-semibold transition-colors",
            isDirty
              ? "text-brand-600 hover:text-brand-700"
              : "cursor-not-allowed text-ink-400",
          )}
        >
          Reset
        </button>
      </div>

      <p className="mt-1 text-xs text-ink-400">
        {resultCount} {resultCount === 1 ? "plan" : "plans"} match
      </p>

      {/* Insurance type */}
      <div className="mt-5">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-400">
          Insurance type
        </p>
        <div className="flex flex-wrap gap-2">
          {INSURANCE_TYPES.map((type) => {
            const active = filters.type === type;
            return (
              <button
                key={type}
                onClick={() => onChange({ type: type as InsuranceType | "All" })}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "border-brand-600 bg-brand-600 text-white"
                    : "border-slate-200 bg-white text-ink-700 hover:border-brand-300 hover:text-brand-600",
                )}
              >
                {type}
              </button>
            );
          })}
        </div>
      </div>

      {/* Premium range */}
      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">
            Max monthly premium
          </p>
          <span className="text-xs font-semibold text-ink-900">
            {formatINR(filters.maxPremium)}
          </span>
        </div>
        <input
          type="range"
          min={100}
          max={PREMIUM_CEILING}
          step={50}
          value={filters.maxPremium}
          onChange={(e) => onChange({ maxPremium: Number(e.target.value) })}
          className="range-input w-full accent-brand-600"
          aria-label="Maximum monthly premium"
        />
        <div className="mt-1 flex justify-between text-[11px] text-ink-400">
          <span>₹100</span>
          <span>{formatINR(PREMIUM_CEILING)}+</span>
        </div>
      </div>

      {/* Coverage range */}
      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">
            Min coverage
          </p>
          <span className="text-xs font-semibold text-ink-900">
            {filters.minCoverage === 0 ? "Any" : formatINRCompact(filters.minCoverage)}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={COVERAGE_CEILING}
          step={100000}
          value={filters.minCoverage}
          onChange={(e) => onChange({ minCoverage: Number(e.target.value) })}
          className="range-input w-full accent-brand-600"
          aria-label="Minimum coverage"
        />
        <div className="mt-1 flex justify-between text-[11px] text-ink-400">
          <span>Any</span>
          <span>{formatINRCompact(COVERAGE_CEILING)}</span>
        </div>
      </div>

      {/* Claim settlement ratio */}
      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">
            Min claim settlement
          </p>
          <span className="text-xs font-semibold text-ink-900">
            {filters.minClaimRatio === 0 ? "Any" : `${filters.minClaimRatio}%`}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={99}
          step={1}
          value={filters.minClaimRatio}
          onChange={(e) => onChange({ minClaimRatio: Number(e.target.value) })}
          className="range-input w-full accent-trust-500"
          aria-label="Minimum claim settlement ratio"
        />
        <div className="mt-1 flex justify-between text-[11px] text-ink-400">
          <span>Any</span>
          <span>99%</span>
        </div>
      </div>
    </aside>
  );
}
