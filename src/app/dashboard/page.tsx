"use client";

import Link from "next/link";
import { useMemo } from "react";
import type { Policy } from "@/types/policy";
import { useApp } from "@/context/AppContext";
import { POLICIES } from "@/data/policies";
import { getPolicy, SCORE_INDEX } from "@/utils/catalogue";
import { buildRecommendations } from "@/utils/recommend";
import { PolicyGrid } from "@/components/PolicyGrid";
import { RecommendationCard } from "@/components/RecommendationCard";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import {
  BookmarkIcon,
  ClockIcon,
  SparkleIcon,
  ChevronRightIcon,
} from "@/components/icons";

export default function DashboardPage() {
  const { saved, recentlyViewed, hydrated } = useApp();

  const recommendations = useMemo(
    () => buildRecommendations(POLICIES, SCORE_INDEX, 3),
    [],
  );

  const savedPolicies = useMemo(
    () => saved.map(getPolicy).filter((p): p is Policy => Boolean(p)),
    [saved],
  );
  const viewedPolicies = useMemo(
    () => recentlyViewed.map(getPolicy).filter((p): p is Policy => Boolean(p)),
    [recentlyViewed],
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
          Your dashboard
        </h1>
        <p className="mt-1 text-sm text-ink-500">
          Recommendations, saved plans and everything you've recently explored.
        </p>
      </header>

      {/* Recommended */}
      <SectionHeader
        icon={<SparkleIcon className="h-4 w-4" />}
        title="Recommended for you"
        hint="Top plans by match score"
      />
      <div className="mb-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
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

      {/* Saved */}
      <SectionHeader
        icon={<BookmarkIcon filled className="h-4 w-4" />}
        title="Saved plans"
        hint={hydrated ? `${savedPolicies.length} bookmarked` : undefined}
        href="/saved"
      />
      <div className="mb-10">
        {!hydrated ? (
          <LoadingSkeleton count={3} />
        ) : savedPolicies.length === 0 ? (
          <EmptyRow message="You haven't saved any plans yet." cta="Discover plans" href="/" />
        ) : (
          <PolicyGrid policies={savedPolicies.slice(0, 6)} />
        )}
      </div>

      {/* Recently viewed */}
      <SectionHeader
        icon={<ClockIcon className="h-4 w-4" />}
        title="Recently viewed"
        hint={hydrated ? `${viewedPolicies.length} plans` : undefined}
      />
      <div>
        {!hydrated ? (
          <LoadingSkeleton count={3} />
        ) : viewedPolicies.length === 0 ? (
          <EmptyRow message="Open a plan's details and it'll show up here." cta="Browse plans" href="/" />
        ) : (
          <PolicyGrid policies={viewedPolicies.slice(0, 6)} />
        )}
      </div>
    </div>
  );
}

function SectionHeader({
  icon,
  title,
  hint,
  href,
}: {
  icon: React.ReactNode;
  title: string;
  hint?: string;
  href?: string;
}) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
          {icon}
        </span>
        <div>
          <h2 className="text-lg font-bold tracking-tight text-ink-900">{title}</h2>
          {hint && <p className="text-xs text-ink-500">{hint}</p>}
        </div>
      </div>
      {href && (
        <Link
          href={href}
          className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700"
        >
          View all <ChevronRightIcon className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

function EmptyRow({ message, cta, href }: { message: string; cta: string; href: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white/60 px-6 py-10 text-center sm:flex-row sm:justify-between sm:text-left">
      <p className="text-sm text-ink-500">{message}</p>
      <Link
        href={href}
        className="inline-flex shrink-0 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
      >
        {cta}
      </Link>
    </div>
  );
}
