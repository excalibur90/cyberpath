"use client";

import {
  Bug,
  Container,
  FlaskConical,
  Gauge,
  GitBranch,
  Globe,
  History,
  Hospital,
  KeyRound,
  type LucideIcon,
  MailWarning,
  Network,
  RadioTower,
  RefreshCw,
  ScrollText,
  Search,
  Terminal,
  Timer,
} from "lucide-react";
import Link from "next/link";
import { LearnHeader } from "@/components/LearnTabs";
import { useProgress } from "@/components/ProgressProvider";
import { GridSkeleton } from "@/components/Skeleton";
import { LevelBadge } from "@/components/ui";
import { Ring, TrackIcon, trackVars } from "@/components/visual";
import { labs } from "@/data/labs";
import { findModule, tracks } from "@/data/tracks";

/** Une icône par lab, pour reconnaître le type de cas d'un coup d'œil. */
const LAB_ICON: Record<string, LucideIcon> = {
  "lab-ssh-bruteforce": Terminal,
  "lab-windows-events": ScrollText,
  "lab-phishing-headers": MailWarning,
  "lab-subnet": Network,
  "lab-beaconing": RadioTower,
  "lab-iam-policy": KeyRound,
  "lab-k8s-pod": Container,
  "lab-ebios-clinique": Hospital,
  "lab-http-headers": Globe,
  "lab-cvss-triage": Gauge,
  "lab-siem-hunt": Search,
  "lab-edr-tree": GitBranch,
  "lab-forensic-timeline": History,
  "lab-yara-rule": Bug,
};

const INTRO = "Des cas réalistes à résoudre dans l'application : journaux, en-têtes, configurations, analyse de risque. Correction automatique, sans IA et gratuit.";

export default function LabsPage() {
  const { progress, loaded } = useProgress();
  if (!loaded)
    return (
      <div>
        <LearnHeader intro={INTRO} />
        <GridSkeleton count={6} />
      </div>
    );
  const done = labs.filter((l) => progress.labs[l.id]).length;
  return (
    <div className="animate-fade">
      <LearnHeader intro={INTRO} />

      <p className="mb-8 text-sm text-muted">
        <span className="font-semibold tabular-nums text-text">{done}</span>/{labs.length} labs réussis au moins une fois
      </p>

      {tracks.map((t) => {
        const list = labs.filter((l) => findModule(l.moduleId)?.track.id === t.id);
        if (!list.length) return null;
        return (
          <section key={t.id} className="mb-12" style={trackVars(t.id)}>
            <h2 className="mb-4 flex items-center gap-3 text-sm font-semibold">
              <TrackIcon trackId={t.id} size={28} />
              {t.title}
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {list.map((l) => {
                const lp = progress.labs[l.id];
                const Icon = LAB_ICON[l.id] ?? FlaskConical;
                return (
                  <li key={l.id}>
                    <Link
                      href={`/labs/${l.id}`}
                      className="group flex h-full flex-col rounded-2xl border border-border p-5 transition-colors hover:border-[color-mix(in_oklab,var(--tc)_50%,var(--border))]"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="grid size-11 place-items-center rounded-xl bg-[color-mix(in_oklab,var(--tc)_12%,transparent)] text-[var(--tc)]">
                          <Icon size={20} strokeWidth={1.75} />
                        </span>
                        {lp ? (
                          <Ring value={lp.best / 100} size={44} stroke={4} color={lp.best >= 80 ? "var(--success)" : "var(--tc)"}>
                            <span className="text-[10px] font-semibold tabular-nums">{lp.best}%</span>
                          </Ring>
                        ) : (
                          <span className="rounded-full border border-border px-2 py-0.5 text-[11px] text-muted">à faire</span>
                        )}
                      </div>
                      <p className="mt-4 font-medium leading-snug">{l.title}</p>
                      <p className="mt-1 flex-1 text-sm leading-relaxed text-muted">{l.summary}</p>
                      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                        <LevelBadge level={l.level} />
                        <span className="flex items-center gap-1">
                          <Timer size={12} /> {l.minutes} min
                        </span>
                        {l.generated && (
                          <span className="flex items-center gap-1">
                            <RefreshCw size={12} /> séries infinies
                          </span>
                        )}
                      </div>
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
