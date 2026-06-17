"use client";

import { BookmarkIcon } from "./icons";
import { cn } from "@/utils/format";

interface SaveButtonProps {
  saved: boolean;
  onToggle: () => void;
  /** Visual variant: a round icon button (cards) or a labelled pill (detail). */
  variant?: "icon" | "pill";
  className?: string;
}

export function SaveButton({ saved, onToggle, variant = "icon", className }: SaveButtonProps) {
  const label = saved ? "Remove from saved" : "Save this plan";

  if (variant === "pill") {
    return (
      <button
        onClick={onToggle}
        aria-pressed={saved}
        className={cn(
          "inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors",
          saved
            ? "border-brand-200 bg-brand-50 text-brand-700"
            : "border-slate-200 text-ink-700 hover:border-brand-300 hover:text-brand-600",
          className,
        )}
      >
        <BookmarkIcon filled={saved} className="h-4 w-4" />
        {saved ? "Saved" : "Save"}
      </button>
    );
  }

  return (
    <button
      onClick={onToggle}
      aria-pressed={saved}
      aria-label={label}
      title={label}
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-lg border transition-all active:scale-90",
        saved
          ? "border-brand-200 bg-brand-50 text-brand-600"
          : "border-slate-200 bg-white text-ink-400 hover:border-brand-200 hover:text-brand-600",
        className,
      )}
    >
      <BookmarkIcon filled={saved} className="h-4 w-4" />
    </button>
  );
}
