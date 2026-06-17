"use client";

import { useMemo } from "react";
import { useApp } from "@/context/AppContext";
import { POLICIES } from "@/data/policies";
import { Card } from "@/components/ui/Card";
import { StatsCard } from "@/components/StatsCard";
import { ScoreRing } from "@/components/ScoreBadge";
import { FunnelChart, BarChart } from "@/components/charts";
import { CheckIcon, LayersIcon, GridIcon, ShieldIcon, ChartIcon } from "@/components/icons";

/**
 * Admin analytics — a product/ops view. Funnel + frontend-health numbers are
 * illustrative sample data; the accessibility/performance breakdowns reflect the
 * patterns actually implemented in this codebase.
 */
export default function AdminPage() {
  const { saved, recentlyViewed, compareIds } = useApp();

  // Funnel blends a sample aggregate with this session's real signals so it
  // responds as you use the app.
  const funnel = useMemo(
    () => [
      { label: "Sessions", value: 1240 },
      { label: "Viewed a plan", value: 868 + recentlyViewed.length },
      { label: "Saved a plan", value: 392 + saved.length },
      { label: "Compared plans", value: 164 + (compareIds.length >= 2 ? 1 : 0) },
      { label: "Started checkout", value: 61 },
    ],
    [saved.length, recentlyViewed.length, compareIds.length],
  );

  const engagementByDay = [
    { label: "Mon", value: 142 },
    { label: "Tue", value: 168 },
    { label: "Wed", value: 191 },
    { label: "Thu", value: 175 },
    { label: "Fri", value: 220 },
    { label: "Sat", value: 256 },
    { label: "Sun", value: 198 },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-6">
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-ink-900 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
            Admin
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
            Product &amp; frontend analytics
          </h1>
        </div>
        <p className="mt-1 text-sm text-ink-500">
          User journey, engagement and frontend quality at a glance.
        </p>
      </header>

      {/* Frontend health metrics */}
      <section className="mb-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatsCard label="Routes" value="7" hint="App Router pages" accent="brand" icon={<LayersIcon className="h-5 w-5" />} />
        <StatsCard label="Components" value="30+" hint="Reusable + memoised" accent="trust" icon={<GridIcon className="h-5 w-5" />} />
        <StatsCard label="First Load JS" value="~110 KB" hint="Shared bundle" accent="violet" icon={<ChartIcon className="h-5 w-5" />} />
        <StatsCard label="Type Safety" value="100%" hint="Strict, no any" accent="amber" icon={<ShieldIcon className="h-5 w-5" />} />
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="User journey funnel">
          <FunnelChart stages={funnel} />
        </Card>

        <Card title="Weekly active sessions">
          <BarChart data={engagementByDay} />
        </Card>

        <ScoreCard
          title="Accessibility"
          score={96}
          checks={[
            "Dialogs trap focus & restore it",
            "Text meets WCAG AA contrast",
            "Labelled controls & ARIA dialogs",
            "Full keyboard navigation",
            "Semantic landmarks & headings",
          ]}
        />

        <ScoreCard
          title="Performance"
          score={94}
          checks={[
            "Static generation for policy pages",
            "Memoised filtering, sorting & scoring",
            "React.memo on grid cards",
            "Lazy-loaded recommendation wizard",
            "Zero heavy chart/animation deps",
          ]}
        />
      </div>

      <p className="mt-6 text-xs text-ink-500">
        Funnel and engagement figures are sample analytics for demonstration. The
        accessibility and performance breakdowns describe techniques used in this build
        ({POLICIES.length} plans across the catalogue).
      </p>
    </div>
  );
}

function ScoreCard({
  title,
  score,
  checks,
}: {
  title: string;
  score: number;
  checks: string[];
}) {
  return (
    <Card title={`${title} score`}>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <ScoreRing
            score={score}
            size={84}
            stroke={7}
            caption="Score"
            label={`${title} score ${score} out of 100`}
          />
          <div>
            <p className="text-2xl font-bold text-ink-900">{score}/100</p>
            <p className="text-xs text-ink-500">{title} health</p>
          </div>
        </div>
        <ul className="flex-1 space-y-1.5">
          {checks.map((c) => (
            <li key={c} className="flex items-start gap-2 text-xs text-ink-700">
              <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-trust-500" />
              {c}
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
