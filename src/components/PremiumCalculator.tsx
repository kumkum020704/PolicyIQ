"use client";

import { useMemo, useState } from "react";
import type { Policy } from "@/types/policy";
import { estimatePremium, defaultInputs } from "@/utils/premium";
import { formatINR, formatINRCompact, cn } from "@/utils/format";
import { Card } from "./ui/Card";
import { GlossaryTerm } from "./GlossaryTerm";

const FAMILY_SIZES = [1, 2, 3, 4, 5, 6];

export function PremiumCalculator({ policy }: { policy: Policy }) {
  const [inputs, setInputs] = useState(() => defaultInputs(policy));

  const coverageMin = Math.round((policy.coverage * 0.5) / 100000) * 100000 || 100000;
  const coverageMax = policy.coverage * 2;
  const coverageStep = Math.max(100000, Math.round(policy.coverage / 10));

  const estimate = useMemo(() => estimatePremium(policy, inputs), [policy, inputs]);
  const delta = estimate - policy.monthlyPremium;

  return (
    <Card title="Premium calculator">
      <p className="-mt-2 mb-5 text-sm text-ink-600">
        Estimate your{" "}
        <GlossaryTerm termKey="premium">premium</GlossaryTerm> by tuning age, cover and family size.
      </p>

      <div className="grid gap-6 sm:grid-cols-[1fr_auto] sm:items-center">
        <div className="space-y-5">
          {/* Age */}
          <Field label="Age" value={`${inputs.age} yrs`}>
            <input
              type="range"
              min={18}
              max={70}
              value={inputs.age}
              onChange={(e) => setInputs((p) => ({ ...p, age: Number(e.target.value) }))}
              className="w-full accent-brand-600"
              aria-label="Age"
            />
          </Field>

          {/* Coverage */}
          <Field label="Coverage" value={formatINRCompact(inputs.coverage)}>
            <input
              type="range"
              min={coverageMin}
              max={coverageMax}
              step={coverageStep}
              value={inputs.coverage}
              onChange={(e) => setInputs((p) => ({ ...p, coverage: Number(e.target.value) }))}
              className="w-full accent-brand-600"
              aria-label="Coverage amount"
            />
          </Field>

          {/* Family size */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-ink-500">
                Family size
              </span>
              <span className="text-xs font-semibold text-ink-900">
                {inputs.familySize} {inputs.familySize === 1 ? "member" : "members"}
              </span>
            </div>
            <div className="flex gap-1.5" role="group" aria-label="Family size">
              {FAMILY_SIZES.map((n) => (
                <button
                  key={n}
                  onClick={() => setInputs((p) => ({ ...p, familySize: n }))}
                  aria-pressed={inputs.familySize === n}
                  className={cn(
                    "h-9 flex-1 rounded-lg border text-sm font-semibold transition-colors",
                    inputs.familySize === n
                      ? "border-brand-600 bg-brand-600 text-white"
                      : "border-slate-200 text-ink-700 hover:border-brand-300",
                  )}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Estimate readout */}
        <div className="rounded-2xl bg-gradient-to-br from-brand-50 to-trust-50 p-5 text-center ring-1 ring-inset ring-brand-100 sm:w-44">
          <p className="text-[11px] font-bold uppercase tracking-wide text-ink-500">
            Estimated premium
          </p>
          <p className="mt-1 text-3xl font-bold tracking-tight text-ink-900">
            {formatINR(estimate)}
          </p>
          <p className="text-xs text-ink-500">per month</p>
          <p
            className={cn(
              "mt-2 inline-flex rounded-full px-2 py-0.5 text-xs font-semibold",
              delta > 0
                ? "bg-amber-50 text-amber-700"
                : delta < 0
                  ? "bg-trust-50 text-trust-700"
                  : "bg-slate-100 text-ink-600",
            )}
          >
            {delta === 0
              ? "Base rate"
              : `${delta > 0 ? "+" : "−"}${formatINR(Math.abs(delta))} vs base`}
          </p>
        </div>
      </div>
      <p className="mt-4 text-[11px] text-ink-500">
        Indicative estimate only — final pricing depends on underwriting.
      </p>
    </Card>
  );
}

function Field({
  label,
  value,
  children,
}: {
  label: string;
  value: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-ink-500">{label}</span>
        <span className="text-xs font-semibold text-ink-900">{value}</span>
      </div>
      {children}
    </div>
  );
}
