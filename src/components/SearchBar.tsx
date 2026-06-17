"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import { POLICIES } from "@/data/policies";
import { cn } from "@/utils/format";
import { SearchIcon, CloseIcon, ClockIcon } from "./icons";

interface SearchBarProps {
  /** Fires (debounced) as the user types — drives live filtering. */
  onQueryChange: (q: string) => void;
  /** Fires when a term is committed (Enter / suggestion) — record recent search. */
  onSubmit?: (q: string) => void;
  recentSearches?: string[];
  onClearRecent?: () => void;
  placeholder?: string;
}

// Unique pool of searchable terms (insurers, plan names, categories).
const SUGGESTION_POOL = Array.from(
  new Set(POLICIES.flatMap((p) => [p.insurer, p.planName, p.type])),
);

export function SearchBar({
  onQueryChange,
  onSubmit,
  recentSearches = [],
  onClearRecent,
  placeholder = "Search plans, insurers or categories…",
}: SearchBarProps) {
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const debounced = useDebounce(text, 250);
  const containerRef = useRef<HTMLDivElement>(null);

  // Push the debounced value up for filtering.
  useEffect(() => {
    onQueryChange(debounced);
  }, [debounced, onQueryChange]);

  // Close the dropdown on outside click.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const suggestions = useMemo(() => {
    const q = text.trim().toLowerCase();
    if (!q) return [];
    return SUGGESTION_POOL.filter((s) => s.toLowerCase().includes(q)).slice(0, 6);
  }, [text]);

  const commit = (value: string) => {
    setText(value);
    onQueryChange(value);
    onSubmit?.(value);
    setOpen(false);
  };

  const showRecent = !text.trim() && recentSearches.length > 0;
  const showSuggestions = suggestions.length > 0;
  const dropdownVisible = open && (showRecent || showSuggestions);

  return (
    <div ref={containerRef} className="relative">
      <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400" />
      <input
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && text.trim()) commit(text.trim());
          if (e.key === "Escape") setOpen(false);
        }}
        placeholder={placeholder}
        aria-label="Search insurance plans"
        className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pl-12 pr-10 text-sm text-ink-900 shadow-card transition-shadow placeholder:text-ink-400 focus:shadow-card-hover"
      />
      {text && (
        <button
          onClick={() => {
            setText("");
            onQueryChange("");
          }}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-ink-400 transition-colors hover:bg-slate-100 hover:text-ink-700"
        >
          <CloseIcon className="h-4 w-4" />
        </button>
      )}

      {dropdownVisible && (
        <div className="absolute z-20 mt-2 w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-card-hover animate-scale-in">
          {showSuggestions
            ? suggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => commit(s)}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-ink-700 transition-colors hover:bg-slate-50"
                >
                  <SearchIcon className="h-4 w-4 text-ink-400" />
                  {s}
                </button>
              ))
            : showRecent && (
                <>
                  <div className="flex items-center justify-between px-3 py-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-ink-400">
                      Recent searches
                    </span>
                    {onClearRecent && (
                      <button
                        onClick={onClearRecent}
                        className="text-xs font-semibold text-brand-600 hover:text-brand-700"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  {recentSearches.map((s) => (
                    <button
                      key={s}
                      onClick={() => commit(s)}
                      className={cn(
                        "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-ink-700 transition-colors hover:bg-slate-50",
                      )}
                    >
                      <ClockIcon className="h-4 w-4 text-ink-400" />
                      {s}
                    </button>
                  ))}
                </>
              )}
        </div>
      )}
    </div>
  );
}
