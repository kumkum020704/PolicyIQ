"use client";

import { useEffect, useState } from "react";

/**
 * SSR-safe persistent state. Initialises with `initial` on the server / first
 * paint, then hydrates from localStorage after mount (avoiding hydration
 * mismatches) and writes back on every change. The `hydrated` flag lets callers
 * avoid flashing empty states before persisted data has loaded.
 */
export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw != null) setValue(JSON.parse(raw) as T);
    } catch {
      /* ignore malformed / unavailable storage */
    }
    setHydrated(true);
  }, [key]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage full or blocked — fail silently */
    }
  }, [key, value, hydrated]);

  return [value, setValue, hydrated] as const;
}
