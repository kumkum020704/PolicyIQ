import type { ReactNode } from "react";
import { cn } from "@/utils/format";

interface StatsCardProps {
  label: string;
  value: string;
  hint?: string;
  icon: ReactNode;
  accent: "brand" | "trust" | "amber" | "violet";
}

const ACCENTS = {
  brand: "bg-brand-50 text-brand-600",
  trust: "bg-trust-50 text-trust-600",
  amber: "bg-amber-50 text-amber-600",
  violet: "bg-violet-50 text-violet-600",
} as const;

export function StatsCard({ label, value, hint, icon, accent }: StatsCardProps) {
  return (
    <div className="group rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card transition-shadow hover:shadow-card-hover sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-ink-500 sm:text-sm">{label}</p>
          <p className="mt-1.5 text-xl font-bold tracking-tight text-ink-900 sm:mt-2 sm:text-2xl">
            {value}
          </p>
          {hint && <p className="mt-1 hidden text-xs text-ink-400 sm:block">{hint}</p>}
        </div>
        <div
          className={cn(
            "hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105 sm:flex",
            ACCENTS[accent],
          )}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}
