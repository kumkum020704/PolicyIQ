"use client";

import { useMemo, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Policy } from "@/types/policy";
import { useApp } from "@/context/AppContext";
import { getPolicy, SCORE_TOTALS } from "@/utils/catalogue";
import { Header } from "./Header";
import { CompareBar } from "./CompareBar";
import { CompareDrawer } from "./CompareDrawer";
import { ToastViewport } from "./ToastViewport";

// The wizard is only loaded when first opened — keeps it out of the initial bundle.
const RecommendationWizard = dynamic(
  () => import("./RecommendationWizard").then((m) => m.RecommendationWizard),
  { ssr: false },
);

export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const {
    compareIds,
    removeCompare,
    clearCompare,
    toasts,
    dismissToast,
    wizardOpen,
    closeWizard,
  } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const selected = useMemo(
    () => compareIds.map((id) => getPolicy(id)).filter((p): p is Policy => Boolean(p)),
    [compareIds],
  );

  return (
    <>
      <Header />

      <main className="min-h-[calc(100vh-4rem)]">{children}</main>

      <SiteFooter />

      <CompareBar
        selected={selected}
        onOpen={() => setDrawerOpen(true)}
        onRemove={removeCompare}
        onClear={clearCompare}
      />

      <CompareDrawer
        open={drawerOpen}
        policies={selected}
        scores={SCORE_TOTALS}
        onClose={() => setDrawerOpen(false)}
        onRemove={removeCompare}
        onClear={() => {
          clearCompare();
          setDrawerOpen(false);
        }}
        onView={(policy) => {
          setDrawerOpen(false);
          router.push(`/policy/${policy.id}`);
        }}
      />

      {wizardOpen && <RecommendationWizard open={wizardOpen} onClose={closeWizard} />}

      <ToastViewport toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}

function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-slate-200/70 bg-white/60">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div>
          <p className="text-sm font-bold text-ink-900">
            Policy<span className="text-brand-600">IQ</span>
          </p>
          <p className="mt-1 max-w-md text-xs text-ink-400">
            A frontend demo. Figures and match scores are illustrative mock data and are
            not insurance advice.
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-500">
          <Link className="hover:text-brand-600" href="/">Discover</Link>
          <Link className="hover:text-brand-600" href="/dashboard">Dashboard</Link>
          <Link className="hover:text-brand-600" href="/analytics">Analytics</Link>
          <Link className="hover:text-brand-600" href="/admin">Admin</Link>
          <Link className="hover:text-brand-600" href="/saved">Saved</Link>
        </nav>
      </div>
    </footer>
  );
}
