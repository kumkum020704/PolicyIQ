"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Filters, SortOption } from "@/types/policy";
import { POLICIES } from "@/data/policies";
import { DEFAULT_FILTERS } from "@/utils/constants";
import { formatINR, formatINRCompact, cn } from "@/utils/format";
import { SCORE_INDEX } from "@/utils/catalogue";
import { buildRecommendations } from "@/utils/recommend";
import { usePolicyFilters } from "@/hooks/usePolicyFilters";
import { useApp } from "@/context/AppContext";

import { StatsCard } from "@/components/StatsCard";
import { SearchBar } from "@/components/SearchBar";
import { FilterPanel } from "@/components/FilterPanel";
import { SortDropdown } from "@/components/SortDropdown";
import { PolicyGrid } from "@/components/PolicyGrid";
import { RecommendationCard } from "@/components/RecommendationCard";
import { EmptyState } from "@/components/EmptyState";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import {
  WalletIcon,
  LayersIcon,
  ShieldIcon,
  SparkleIcon,
  SlidersIcon,
  ChevronDownIcon,
} from "@/components/icons";

export default function HomePage() {
  const { openWizard, recentSearches, addRecentSearch, clearRecentSearches } = useApp();

  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [sort, setSort] = useState<SortOption>("best-match");
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 700);
    return () => clearTimeout(t);
  }, []);

  const visible = usePolicyFilters(POLICIES, filters, sort, SCORE_INDEX);
  const recommendations = useMemo(() => buildRecommendations(POLICIES, SCORE_INDEX, 3), []);

  const stats = useMemo(() => {
    const avgPremium = Math.round(
      POLICIES.reduce((s, p) => s + p.monthlyPremium, 0) / POLICIES.length,
    );
    const maxCoverage = Math.max(...POLICIES.map((p) => p.coverage));
    const recommended = POLICIES.filter((p) => SCORE_INDEX[p.id].total >= 85).length;
    return { avgPremium, maxCoverage, recommended };
  }, []);

  const updateFilters = useCallback(
    (patch: Partial<Filters>) => setFilters((prev) => ({ ...prev, ...patch })),
    [],
  );
  const resetFilters = useCallback(() => setFilters(DEFAULT_FILTERS), []);
  const onSearchChange = useCallback(
    (search: string) => setFilters((prev) => ({ ...prev, search })),
    [],
  );

  const isDirty = useMemo(
    () => JSON.stringify(filters) !== JSON.stringify(DEFAULT_FILTERS),
    [filters],
  );

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-slate-200/60">
        <div aria-hidden className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-brand-200/40 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute right-0 top-10 h-64 w-64 rounded-full bg-trust-200/40 blur-3xl" />
        <div className="relative mx-auto max-w-3xl px-4 pb-10 pt-14 text-center sm:px-6 sm:pt-20 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/70 px-3 py-1 text-xs font-medium text-brand-700 shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-trust-500" />
            {POLICIES.length} curated plans · smart match scoring
          </span>
          <h1 className="mt-5 text-balance text-4xl font-bold tracking-tight text-ink-900 sm:text-5xl">
            Insurance that actually{" "}
            <span className="bg-gradient-to-r from-brand-600 to-trust-500 bg-clip-text text-transparent">
              fits you
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-pretty text-base text-ink-500 sm:text-lg">
            Answer a few questions and PolicyIQ scores every plan against your needs —
            then compare the best ones side by side.
          </p>

          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              onClick={openWizard}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-card transition-all hover:bg-brand-700 hover:shadow-card-hover active:scale-[0.98]"
            >
              <SparkleIcon className="h-4 w-4" />
              Find My Ideal Plan
            </button>
            <span className="text-sm text-ink-400">takes under a minute</span>
          </div>

          <div className="mx-auto mt-7 max-w-xl">
            <SearchBar
              onQueryChange={onSearchChange}
              onSubmit={addRecentSearch}
              recentSearches={recentSearches}
              onClearRecent={clearRecentSearches}
            />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* KPIs */}
        <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <StatsCard label="Total Plans" value={String(POLICIES.length)} hint="Across 6 categories" accent="brand" icon={<LayersIcon className="h-5 w-5" />} />
          <StatsCard label="Average Premium" value={`${formatINR(stats.avgPremium)}/mo`} hint="Blended monthly cost" accent="trust" icon={<WalletIcon className="h-5 w-5" />} />
          <StatsCard label="Highest Coverage" value={formatINRCompact(stats.maxCoverage)} hint="Top sum assured" accent="violet" icon={<ShieldIcon className="h-5 w-5" />} />
          <StatsCard label="Recommended" value={String(stats.recommended)} hint="Excellent match (85+)" accent="amber" icon={<SparkleIcon className="h-5 w-5" />} />
        </section>

        {/* Recommended (hidden while filtering) */}
        {!loading && !isDirty && (
          <section className="mt-10">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                <SparkleIcon className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-lg font-bold tracking-tight text-ink-900">Recommended for you</h2>
                <p className="text-xs text-ink-500">Top plans by match score, and why they stand out</p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {recommendations.map((rec, i) => (
                <RecommendationCard
                  key={rec.policy.id}
                  policy={rec.policy}
                  score={rec.score.total}
                  reasons={rec.reasons}
                  rank={i + 1}
                />
              ))}
            </div>
          </section>
        )}

        {/* Catalogue */}
        <section id="plans" className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
          <div className="lg:sticky lg:top-20 lg:self-start">
            <button
              onClick={() => setFiltersOpen((o) => !o)}
              aria-expanded={filtersOpen}
              className="mb-3 flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-ink-900 shadow-card lg:hidden"
            >
              <span className="flex items-center gap-2">
                <SlidersIcon className="h-4 w-4 text-brand-600" />
                Filters
                {isDirty && <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />}
              </span>
              <ChevronDownIcon className={cn("h-4 w-4 text-ink-400 transition-transform", filtersOpen && "rotate-180")} />
            </button>
            <div className={cn(filtersOpen ? "block" : "hidden", "lg:block")}>
              <FilterPanel
                filters={filters}
                onChange={updateFilters}
                onReset={resetFilters}
                resultCount={visible.length}
                isDirty={isDirty}
              />
            </div>
          </div>

          <div>
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-lg font-bold tracking-tight text-ink-900">
                {loading
                  ? "Loading plans"
                  : `${visible.length} ${visible.length === 1 ? "plan" : "plans"} available`}
              </h2>
              <SortDropdown value={sort} onChange={setSort} />
            </div>

            {loading ? (
              <LoadingSkeleton count={6} />
            ) : visible.length === 0 ? (
              <EmptyState onReset={isDirty ? resetFilters : undefined} />
            ) : (
              <PolicyGrid policies={visible} />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
