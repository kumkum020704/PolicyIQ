import type { ReactNode } from "react";
import { cn } from "@/utils/format";

/** A titled content card — the standard surface used across detail & analytics. */
export function Card({
  title,
  action,
  children,
  className,
  titleId,
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  titleId?: string;
}) {
  return (
    <section className={cn("rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6", className)}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && (
            <h2 id={titleId} className="text-base font-bold tracking-tight text-ink-900">
              {title}
            </h2>
          )}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

/** Section heading with an accent icon chip — reused on the dashboard & home. */
export function SectionHeading({
  icon,
  title,
  hint,
  action,
}: {
  icon: ReactNode;
  title: string;
  hint?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
          {icon}
        </span>
        <div>
          <h2 className="text-lg font-bold tracking-tight text-ink-900">{title}</h2>
          {hint && <p className="text-xs text-ink-500">{hint}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}
