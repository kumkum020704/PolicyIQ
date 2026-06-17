"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { lookupGlossary } from "@/data/glossary";
import { cn } from "@/utils/format";

interface GlossaryTermProps {
  /** Key into the glossary (case-insensitive), e.g. "claim settlement ratio". */
  termKey: string;
  children?: ReactNode;
  className?: string;
}

/**
 * Inline term with an accessible definition popover. Works for mouse (hover),
 * keyboard (focus) and touch (tap) — toggles on click, closes on Escape / blur /
 * outside click, and is announced via `aria-describedby` while open.
 */
export function GlossaryTerm({ termKey, children, className }: GlossaryTermProps) {
  const entry = lookupGlossary(termKey);
  const [open, setOpen] = useState(false);
  const id = useId();
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Unknown term → render label as plain text, no affordance.
  if (!entry) return <>{children ?? termKey}</>;

  return (
    <span ref={ref} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        aria-expanded={open}
        aria-describedby={open ? id : undefined}
        className={cn(
          "cursor-help font-medium text-ink-700 underline decoration-dotted decoration-ink-400 underline-offset-2 transition-colors hover:text-brand-600",
          className,
        )}
      >
        {children ?? entry.term}
      </button>
      {open && (
        <span
          role="tooltip"
          id={id}
          className="absolute bottom-full left-1/2 z-50 mb-2 w-60 -translate-x-1/2 rounded-xl border border-slate-200 bg-white p-3 text-left shadow-card-hover animate-scale-in"
        >
          <span className="block text-xs font-bold text-ink-900">{entry.term}</span>
          <span className="mt-1 block text-xs leading-relaxed text-ink-600">
            {entry.definition}
          </span>
        </span>
      )}
    </span>
  );
}
