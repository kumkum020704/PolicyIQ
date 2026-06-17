"use client";

import Link from "next/link";
import { useMemo } from "react";
import type { Policy } from "@/types/policy";
import { useApp } from "@/context/AppContext";
import { getPolicy } from "@/utils/catalogue";
import { PolicyGrid } from "@/components/PolicyGrid";
import { EmptyState } from "@/components/EmptyState";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { BookmarkIcon } from "@/components/icons";

export default function SavedPage() {
  const { saved, hydrated } = useApp();

  const policies = useMemo(
    () => saved.map((id) => getPolicy(id)).filter((p): p is Policy => Boolean(p)),
    [saved],
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <BookmarkIcon filled className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink-900">Saved plans</h1>
          <p className="text-sm text-ink-500">
            {hydrated ? `${policies.length} plan${policies.length === 1 ? "" : "s"} bookmarked` : "Loading your saved plans…"}
          </p>
        </div>
      </div>

      {!hydrated ? (
        <LoadingSkeleton count={3} />
      ) : policies.length === 0 ? (
        <EmptyState
          title="No saved plans yet"
          message="Tap the bookmark on any plan to keep it here for later. Your picks are saved on this device."
        />
      ) : (
        <PolicyGrid policies={policies} />
      )}

      {hydrated && policies.length === 0 && (
        <div className="mt-6 text-center">
          <Link
            href="/"
            className="inline-flex rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
          >
            Discover plans
          </Link>
        </div>
      )}
    </div>
  );
}
