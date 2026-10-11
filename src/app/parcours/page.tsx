"use client";

import Link from "next/link";
import { useProgress } from "@/components/ProgressProvider";
import { LearnHeader } from "@/components/LearnTabs";
import { LevelBadge, ProgressBar } from "@/components/ui";
import { tracks } from "@/data/tracks";
import { trackCompletion, trackLevel } from "@/lib/learning";

export default function ParcoursPage() {
  const { progress } = useProgress();
  const goal = progress.profile?.goal;
  return (
    <div className="animate-fade">
      <LearnHeader intro="Commence par les Fondamentaux, puis ta spécialité. Chaque module suit 5 étapes et se valide par un quiz à 80 %." />
      <ul className="divide-y divide-border border-y border-border">
        {tracks.map((t) => {
          const c = trackCompletion(progress, t);
          const hoursLeft = t.modules.filter((m) => progress.modules[m.id]?.status !== "valide").reduce((s, m) => s + m.hours, 0);
          const lvl = trackLevel(progress, t.id);
          return (
            <li key={t.id}>
              <Link href={`/parcours/${t.id}`} className="group grid gap-4 py-7 sm:grid-cols-[1fr_12rem] sm:items-center sm:gap-10">
                <div>
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h2 className="text-lg font-medium group-hover:text-accent">{t.title}</h2>
                    {goal === t.id && <span className="text-xs text-accent">ton objectif</span>}
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{t.description}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                    {lvl && <LevelBadge level={lvl} />}
                    <span>{t.modules.length} modules</span>
                    <span>≈ {hoursLeft} h restantes</span>
                  </div>
                </div>
                <ProgressBar value={c.ratio * 100} label={`${c.done}/${c.total} validés`} />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
