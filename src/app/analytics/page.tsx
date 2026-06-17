"use client";

import { useMemo } from "react";
import type { InsuranceType } from "@/types/policy";
import { useApp } from "@/context/AppContext";
import { POLICIES } from "@/data/policies";
import { formatINR, formatINRCompact } from "@/utils/format";
import { StatsCard } from "@/components/StatsCard";
import {
  BarChart,
  DonutChart,
  ScatterChart,
  RankedBars,
  type ScatterPoint,
} from "@/components/charts";
import { LayersIcon, WalletIcon, ShieldIcon, BookmarkIcon } from "@/components/icons";

const TYPES: InsuranceType[] = [
  "Health",
  "Term Life",
  "Car",
  "Two-Wheeler",
  "Travel",
  "Home",
];

export default function AnalyticsPage() {
  const { saved } = useApp();

  const data = useMemo(() => {
    const typeIndex = (t: InsuranceType) => TYPES.indexOf(t);

    const categoryDistribution = TYPES.map((t) => ({
      label: t,
      value: POLICIES.filter((p) => p.type === t).length,
    })).filter((d) => d.value > 0);

    const premiumVsCoverage: ScatterPoint[] = POLICIES.map((p) => ({
      x: p.monthlyPremium,
      y: p.coverage,
      label: `${p.planName} (${p.insurer})`,
      colorIndex: typeIndex(p.type),
    }));

    const claimByCategory = TYPES.map((t) => {
      const group = POLICIES.filter((p) => p.type === t);
      const avg =
        group.reduce((s, p) => s + p.claimSettlementRatio, 0) / (group.length || 1);
      return { label: t.split(" ")[0], value: Math.round(avg * 10) / 10 };
    });

    const topRated = [...POLICIES]
      .sort((a, b) => b.rating - a.rating || b.reviews - a.reviews)
      .slice(0, 5)
      .map((p) => ({
        label: p.planName,
        sub: p.insurer,
        value: p.rating,
        display: `${p.rating.toFixed(1)} ★`,
      }));

    // Derived "saves" = popularity proxy (reviews) + a boost for plans you saved.
    const mostSaved = [...POLICIES]
      .map((p) => ({
        policy: p,
        saves: Math.round(p.reviews / 100) + (saved.includes(p.id) ? 50 : 0),
      }))
      .sort((a, b) => b.saves - a.saves)
      .slice(0, 5)
      .map(({ policy, saves }) => ({
        label: policy.planName,
        sub: policy.insurer,
        value: saves,
        display: saves.toLocaleString("en-IN"),
      }));

    const avgPremium = Math.round(
      POLICIES.reduce((s, p) => s + p.monthlyPremium, 0) / POLICIES.length,
    );
    const avgClaim =
      Math.round(
        (POLICIES.reduce((s, p) => s + p.claimSettlementRatio, 0) / POLICIES.length) * 10,
      ) / 10;

    return {
      categoryDistribution,
      premiumVsCoverage,
      claimByCategory,
      topRated,
      mostSaved,
      avgPremium,
      avgClaim,
    };
  }, [saved]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
          Market analytics
        </h1>
        <p className="mt-1 text-sm text-ink-500">
          How the {POLICIES.length} plans in the catalogue stack up on price, cover and trust.
        </p>
      </header>

      <section className="mb-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatsCard label="Total Plans" value={String(POLICIES.length)} accent="brand" icon={<LayersIcon className="h-5 w-5" />} />
        <StatsCard label="Avg Premium" value={`${formatINR(data.avgPremium)}/mo`} accent="trust" icon={<WalletIcon className="h-5 w-5" />} />
        <StatsCard label="Avg Claim Ratio" value={`${data.avgClaim}%`} accent="violet" icon={<ShieldIcon className="h-5 w-5" />} />
        <StatsCard label="Your Saved" value={String(saved.length)} accent="amber" icon={<BookmarkIcon filled className="h-5 w-5" />} />
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Premium vs Coverage" subtitle="Each dot is a plan — up and to the left is better value.">
          <ScatterChart
            points={data.premiumVsCoverage}
            xLabel="Monthly premium"
            yLabel="Coverage"
            formatX={(n) => formatINR(Math.round(n))}
            formatY={(n) => formatINRCompact(Math.round(n))}
          />
        </ChartCard>

        <ChartCard title="Average claim settlement" subtitle="Mean claim-settlement ratio by category.">
          <BarChart data={data.claimByCategory} unit="%" />
        </ChartCard>

        <ChartCard title="Category distribution" subtitle="How the catalogue splits across insurance types.">
          <DonutChart data={data.categoryDistribution} />
        </ChartCard>

        <div className="grid gap-6">
          <ChartCard title="Top rated plans" subtitle="Highest customer ratings.">
            <RankedBars rows={data.topRated} color="#f59e0b" />
          </ChartCard>
          <ChartCard title="Most saved plans" subtitle="Popularity proxy, boosted by your own saves.">
            <RankedBars rows={data.mostSaved} color="#3b65f0" />
          </ChartCard>
        </div>
      </div>
    </div>
  );
}

function ChartCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6">
      <h2 className="text-base font-bold tracking-tight text-ink-900">{title}</h2>
      <p className="mt-0.5 text-xs text-ink-500">{subtitle}</p>
      <div className="mt-5">{children}</div>
    </section>
  );
}
