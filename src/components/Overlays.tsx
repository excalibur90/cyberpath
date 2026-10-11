"use client";

import { useProgress } from "@/components/ProgressProvider";

const DOT = {
  xp: "bg-accent",
  badge: "bg-text",
  info: "bg-muted",
  error: "bg-danger",
};

/** Notifications discrètes (XP, badges, erreurs) en bas à droite. */
export function Overlays() {
  const { toasts } = useProgress();
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="animate-fade flex items-center gap-2.5 rounded-md border border-border bg-bg px-3.5 py-2 text-sm shadow-sm">
          <span className={`size-1.5 rounded-full ${DOT[t.tone]}`} />
          {t.text}
        </div>
      ))}
    </div>
  );
}
