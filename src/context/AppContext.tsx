"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useToast, type Toast } from "@/hooks/useToast";
import { MAX_COMPARE } from "@/utils/constants";

const SAVED_LIMIT = 50;
const RECENT_VIEW_LIMIT = 8;
const RECENT_SEARCH_LIMIT = 6;

interface AppContextValue {
  // Saved / bookmarked plans (most-recently-saved first).
  saved: string[];
  isSaved: (id: string) => boolean;
  toggleSave: (id: string) => void;

  // Recently viewed plans (most recent first).
  recentlyViewed: string[];
  addRecentlyViewed: (id: string) => void;

  // Past search terms (most recent first).
  recentSearches: string[];
  addRecentSearch: (term: string) => void;
  clearRecentSearches: () => void;

  // Compare selection (max 3) — shared across pages and persisted.
  compareIds: string[];
  isComparing: (id: string) => boolean;
  compareFull: boolean;
  toggleCompare: (id: string) => void;
  removeCompare: (id: string) => void;
  clearCompare: () => void;

  // Transient notifications.
  toasts: Toast[];
  notify: (message: string, tone?: Toast["tone"]) => void;
  dismissToast: (id: number) => void;

  // "Find My Ideal Plan" wizard (global so any page can launch it).
  wizardOpen: boolean;
  openWizard: () => void;
  closeWizard: () => void;

  /** True once persisted state has loaded from localStorage. */
  hydrated: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved, savedReady] = useLocalStorage<string[]>("policyiq:saved", []);
  const [recentlyViewed, setRecentlyViewed, viewsReady] = useLocalStorage<string[]>(
    "policyiq:recently-viewed",
    [],
  );
  const [recentSearches, setRecentSearches] = useLocalStorage<string[]>(
    "policyiq:recent-searches",
    [],
  );
  const [compareIds, setCompareIds] = useLocalStorage<string[]>("policyiq:compare", []);
  const { toasts, notify, dismiss: dismissToast } = useToast();
  const [wizardOpen, setWizardOpen] = useState(false);
  const openWizard = useCallback(() => setWizardOpen(true), []);
  const closeWizard = useCallback(() => setWizardOpen(false), []);

  const isSaved = useCallback((id: string) => saved.includes(id), [saved]);
  const toggleSave = useCallback(
    (id: string) => {
      setSaved((prev) => {
        const next = prev.includes(id)
          ? prev.filter((x) => x !== id)
          : [id, ...prev].slice(0, SAVED_LIMIT);
        notify(prev.includes(id) ? "Removed from saved plans" : "Saved to your plans");
        return next;
      });
    },
    [setSaved, notify],
  );

  const addRecentlyViewed = useCallback(
    (id: string) => {
      setRecentlyViewed((prev) =>
        [id, ...prev.filter((x) => x !== id)].slice(0, RECENT_VIEW_LIMIT),
      );
    },
    [setRecentlyViewed],
  );

  const addRecentSearch = useCallback(
    (term: string) => {
      const q = term.trim();
      if (!q) return;
      setRecentSearches((prev) =>
        [q, ...prev.filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(
          0,
          RECENT_SEARCH_LIMIT,
        ),
      );
    },
    [setRecentSearches],
  );

  const clearRecentSearches = useCallback(() => setRecentSearches([]), [setRecentSearches]);

  const isComparing = useCallback((id: string) => compareIds.includes(id), [compareIds]);
  const compareFull = compareIds.length >= MAX_COMPARE;

  const toggleCompare = useCallback(
    (id: string) => {
      setCompareIds((prev) => {
        if (prev.includes(id)) return prev.filter((x) => x !== id);
        if (prev.length >= MAX_COMPARE) {
          notify(`You can compare up to ${MAX_COMPARE} plans at a time`, "warn");
          return prev;
        }
        return [...prev, id];
      });
    },
    [setCompareIds, notify],
  );

  const removeCompare = useCallback(
    (id: string) => setCompareIds((prev) => prev.filter((x) => x !== id)),
    [setCompareIds],
  );
  const clearCompare = useCallback(() => setCompareIds([]), [setCompareIds]);

  const value = useMemo<AppContextValue>(
    () => ({
      saved,
      isSaved,
      toggleSave,
      recentlyViewed,
      addRecentlyViewed,
      recentSearches,
      addRecentSearch,
      clearRecentSearches,
      compareIds,
      isComparing,
      compareFull,
      toggleCompare,
      removeCompare,
      clearCompare,
      toasts,
      notify,
      dismissToast,
      wizardOpen,
      openWizard,
      closeWizard,
      hydrated: savedReady && viewsReady,
    }),
    [
      saved,
      isSaved,
      toggleSave,
      recentlyViewed,
      addRecentlyViewed,
      recentSearches,
      addRecentSearch,
      clearRecentSearches,
      compareIds,
      isComparing,
      compareFull,
      toggleCompare,
      removeCompare,
      clearCompare,
      toasts,
      notify,
      dismissToast,
      wizardOpen,
      openWizard,
      closeWizard,
      savedReady,
      viewsReady,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within <AppProvider>");
  return ctx;
}
