"use client";

import type { Toast } from "@/hooks/useToast";
import { cn } from "@/utils/format";
import { AlertIcon, CloseIcon } from "./icons";

interface ToastViewportProps {
  toasts: Toast[];
  onDismiss: (id: number) => void;
}

/** Top-centre toast stack. Sits above modals and the compare tray. */
export function ToastViewport({ toasts, onDismiss }: ToastViewportProps) {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-[60] flex flex-col items-center gap-2 px-4">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          aria-live="polite"
          className={cn(
            "pointer-events-auto flex max-w-md items-center gap-2.5 rounded-xl border px-4 py-2.5 text-sm font-medium shadow-card-hover animate-slide-up",
            t.tone === "warn"
              ? "border-amber-200 bg-amber-50 text-amber-800"
              : "border-slate-200 bg-white text-ink-900",
          )}
        >
          <AlertIcon
            className={cn(
              "h-4 w-4 shrink-0",
              t.tone === "warn" ? "text-amber-500" : "text-brand-500",
            )}
          />
          <span>{t.message}</span>
          <button
            onClick={() => onDismiss(t.id)}
            aria-label="Dismiss notification"
            className="-mr-1 ml-1 rounded-md p-1 opacity-60 transition hover:bg-black/5 hover:opacity-100"
          >
            <CloseIcon className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
