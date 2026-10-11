"use client";

import { useProgress } from "@/components/ProgressProvider";
import { btn } from "@/components/ui";

export function GoalButton({ certId, compact }: { certId: string; compact?: boolean }) {
  const { progress, loaded, update } = useProgress();
  const active = progress.certGoals.includes(certId);
  const toggle = () =>
    update((p) => ({
      ...p,
      certGoals: active ? p.certGoals.filter((id) => id !== certId) : [...p.certGoals, certId],
    }));

  if (compact) {
    return (
      <button disabled={!loaded} aria-pressed={active} onClick={toggle} className={active ? "text-text" : "text-muted hover:text-text"}>
        {active ? "✓ Dans mes objectifs" : "+ Objectif"}
      </button>
    );
  }
  return (
    <button disabled={!loaded} aria-pressed={active} onClick={toggle} className={active ? btn.primary : btn.secondary}>
      {active ? "✓ Dans mes objectifs" : "Ajouter à mes objectifs"}
    </button>
  );
}
