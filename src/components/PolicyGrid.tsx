"use client";

import type { Policy } from "@/types/policy";
import { useApp } from "@/context/AppContext";
import { SCORE_INDEX, SIGNALS_BY_ID } from "@/utils/catalogue";
import { PolicyCard } from "./PolicyCard";

/**
 * Connects the catalogue grid to app state once, so individual `PolicyCard`s
 * stay presentational and memoised. Score + signals come from precomputed,
 * stable lookups; the save / compare handlers are stable context callbacks.
 */
export function PolicyGrid({ policies }: { policies: Policy[] }) {
  const { isSaved, toggleSave, isComparing, compareFull, toggleCompare } = useApp();

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {policies.map((policy) => (
        <PolicyCard
          key={policy.id}
          policy={policy}
          score={SCORE_INDEX[policy.id].total}
          signals={SIGNALS_BY_ID[policy.id]}
          isSaved={isSaved(policy.id)}
          isComparing={isComparing(policy.id)}
          canCompare={!compareFull}
          onToggleSave={toggleSave}
          onToggleCompare={toggleCompare}
        />
      ))}
    </div>
  );
}
