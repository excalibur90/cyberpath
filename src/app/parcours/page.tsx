"use client";

import { ArrowRight, Check, Clock } from "lucide-react";
import Link from "next/link";
import { useProgress } from "@/components/ProgressProvider";
import { LearnHeader } from "@/components/LearnTabs";
import { GridSkeleton } from "@/components/Skeleton";
import { LevelBadge } from "@/components/ui";
import { Ring, TrackIcon, trackVars } from "@/components/visual";
import { tracks } from "@/data/tracks";
import { trackCompletion, trackLevel } from "@/lib/learning";

const INTRO = "Commence par les Fondamentaux, puis ta spécialité. Chaque module suit 5 étapes et se valide par un quiz à 80 %.";

export default function ParcoursPage() {
  const { progress, loaded } = useProgress();
  const goal = progress.profile?.goal;
  // Avant le chargement, la progression est vide : on n'affiche pas de faux « 0 % ».
  if (!loaded)
    return (
      <div>
        <LearnHeader intro={INTRO} />
        <GridSkeleton />
      </div>
    );
  return (
    <div className="animate-fade">
      <LearnHeader intro={INTRO} />
      <ul className="grid gap-4 sm:grid-cols-2">
        {tracks.map((t) => {
          const c = trackCompletion(progress, t);
          const hoursLeft = t.modules.filter((m) => progress.modules[m.id]?.status !== "valide").reduce((s, m) => s + m.hours, 0);
          const lvl = trackLevel(progress, t.id);
          return (
            <li key={t.id}>
              <Link
                href={`/parcours/${t.id}`}
                style={trackVars(t.id)}
                className="group flex h-full flex-col rounded-3xl border border-border bg-[linear-gradient(160deg,color-mix(in_oklab,var(--tc)_9%,var(--bg)),var(--bg)_55%)] p-6 transition-colors hover:border-[color-mix(in_oklab,var(--tc)_50%,var(--border))]"
              >
                <div className="flex items-start justify-between gap-4">
                  <TrackIcon trackId={t.id} size={48} />
                  <Ring value={c.ratio} size={52} stroke={5} color="var(--tc)">
                    <span className="text-[11px] font-semibold tabular-nums">{Math.round(c.ratio * 100)}%</span>
                  </Ring>
                </div>
                <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h2 className="text-lg font-semibold tracking-tight">{t.title}</h2>
                  {goal === t.id ? (
                    <span className="text-xs font-medium text-[var(--tc)]">ton objectif</span>
                  ) : (
                    t.optional && <span className="text-xs text-muted">spécialité complémentaire, hors de ton plan</span>
                  )}
                </div>
                <p className="mt-0.5 text-sm font-medium text-[var(--tc)]">{t.tagline}</p>
                <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-muted">{t.description}</p>
                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                  {lvl && <LevelBadge level={lvl} />}
                  <span>
                    {c.done}/{c.total} modules
                  </span>
                  {c.done === c.total ? (
                    <span className="flex items-center gap-1 font-medium text-[var(--tc)]">
                      <Check size={13} strokeWidth={2.5} /> Terminé
                    </span>
                  ) : (
                    <span className="flex items-center gap-1">
                      <Clock size={12} /> ≈ {hoursLeft} h
                    </span>
                  )}
                  <ArrowRight size={15} className="ml-auto text-[var(--tc)] transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
