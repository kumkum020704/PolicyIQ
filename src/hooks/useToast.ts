import { useCallback, useRef, useState } from "react";

export interface Toast {
  id: number;
  message: string;
  tone: "info" | "warn";
}

export interface UseToastResult {
  toasts: Toast[];
  notify: (message: string, tone?: Toast["tone"]) => void;
  dismiss: (id: number) => void;
}

/**
 * Minimal, dependency-free toast queue. Auto-dismisses after `timeout` and
 * de-dupes identical messages so rapid clicks don't stack the same notice.
 */
export function useToast(timeout = 2600): UseToastResult {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (message: string, tone: Toast["tone"] = "info") => {
      const id = nextId.current++;
      setToasts((prev) =>
        prev.some((t) => t.message === message)
          ? prev
          : [...prev, { id, message, tone }],
      );
      setTimeout(() => dismiss(id), timeout);
    },
    [dismiss, timeout],
  );

  return { toasts, notify, dismiss };
}
