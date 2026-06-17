"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { cn } from "@/utils/format";
import { Button } from "./ui/Button";
import { ShieldIcon, SparkleIcon, BookmarkIcon, MenuIcon, CloseIcon } from "./icons";

const NAV = [
  { href: "/", label: "Discover" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/analytics", label: "Analytics" },
  { href: "/admin", label: "Admin" },
];

export function Header() {
  const pathname = usePathname();
  const { saved, hydrated, openWizard } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
            <ShieldIcon className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <p className="text-base font-bold tracking-tight text-ink-900">
              Policy<span className="text-brand-600">IQ</span>
            </p>
            <p className="hidden text-[11px] text-ink-400 sm:block">Smart insurance discovery</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive(item.href)
                  ? "bg-brand-50 text-brand-700"
                  : "text-ink-600 hover:bg-slate-100 hover:text-ink-900",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/saved"
            aria-label="Saved plans"
            className={cn(
              "relative flex h-10 w-10 items-center justify-center rounded-xl border transition-colors",
              isActive("/saved")
                ? "border-brand-200 bg-brand-50 text-brand-600"
                : "border-slate-200 text-ink-600 hover:border-brand-200 hover:text-brand-600",
            )}
          >
            <BookmarkIcon filled={isActive("/saved")} className="h-5 w-5" />
            {hydrated && saved.length > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-600 px-1 text-[11px] font-bold text-white">
                {saved.length}
              </span>
            )}
          </Link>

          <Button onClick={openWizard} variant="secondary" className="px-3.5 sm:px-4">
            <SparkleIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Find My Ideal Plan</span>
            <span className="sm:hidden">Find Plan</span>
          </Button>

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-ink-700 transition-colors hover:bg-slate-100 md:hidden"
          >
            {menuOpen ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile nav panel */}
      {menuOpen && (
        <nav className="border-t border-slate-200/70 bg-white px-4 py-2 md:hidden">
          {[...NAV, { href: "/saved", label: "Saved plans" }].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className={cn(
                "block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive(item.href)
                  ? "bg-brand-50 text-brand-700"
                  : "text-ink-700 hover:bg-slate-100",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
