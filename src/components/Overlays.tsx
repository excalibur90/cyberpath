"use client";

import { useProgress } from "@/components/ProgressProvider";

const DOT = {
  xp: "bg-accent",
  info: "bg-muted",
  error: "bg-danger",
};

/** Notifications discrètes (étapes franchies, erreurs) en bas à droite. */
export function Overlays() {
  const { toasts } = useProgress();
  return (
    <div className="pointer-events-none fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] right-4 z-50 md:bottom-4 flex flex-col items-end gap-2" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="animate-fade flex items-center gap-2.5 rounded-md border border-border bg-bg px-3.5 py-2 text-sm shadow-sm">
          <span className={`size-1.5 rounded-full ${DOT[t.tone]}`} />
          {t.text}
        </div>
      ))}
    </div>
  );
}
