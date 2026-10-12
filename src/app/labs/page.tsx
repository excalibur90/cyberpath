"use client";

import Link from "next/link";
import { LearnHeader } from "@/components/LearnTabs";
import { useProgress } from "@/components/ProgressProvider";
import { LevelBadge, SectionTitle } from "@/components/ui";
import { labs } from "@/data/labs";
import { findModule, tracks } from "@/data/tracks";

export default function LabsPage() {
  const { progress } = useProgress();
  return (
    <div className="animate-fade">
      <LearnHeader intro="Des cas réalistes à résoudre dans l'application : journaux, en-têtes, configurations, analyse de risque. Correction automatique, sans IA et gratuit." />
      {tracks.map((t) => {
        const list = labs.filter((l) => findModule(l.moduleId)?.track.id === t.id);
        if (!list.length) return null;
        return (
          <section key={t.id} className="mb-12">
            <SectionTitle>{t.title}</SectionTitle>
            <ul className="divide-y divide-border border-y border-border">
              {list.map((l) => {
                const lp = progress.labs[l.id];
                return (
                  <li key={l.id}>
                    <Link href={`/labs/${l.id}`} className="group flex items-start justify-between gap-6 py-5">
                      <span className="min-w-0">
                        <span className="font-medium group-hover:text-accent">{l.title}</span>
                        <span className="mt-1 block text-sm text-muted">{l.summary}</span>
                        <span className="mt-2 flex flex-wrap items-center gap-x-4 text-xs text-muted">
                          <LevelBadge level={l.level} />
                          <span>≈ {l.minutes} min</span>
                          <span>{findModule(l.moduleId)!.module.title}</span>
                          {l.generated && <span>nouvelle série à chaque fois</span>}
                        </span>
                      </span>
                      <span className={`shrink-0 text-sm tabular-nums ${lp ? "text-success" : "text-muted"}`}>{lp ? `${lp.best} %` : "à faire"}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
