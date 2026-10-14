"use client";

import { ArrowRight, Check, Clock, Zap } from "lucide-react";
import Link from "next/link";
import { useProgress } from "@/components/ProgressProvider";
import { PageSkeleton } from "@/components/Skeleton";
import { SectionTitle } from "@/components/ui";
import { Ring, TrackIcon, trackVars } from "@/components/visual";
import { certifications } from "@/data/certifications";
import { getTrack } from "@/data/tracks";
import { moduleMastery, recommendFor, trackCompletion, trackLevel, type Recommendation } from "@/lib/learning";
import { LEVEL_LABEL, type Level } from "@/lib/types";

const LEVELS: Level[] = ["debutant", "intermediaire", "avance"];

const REC_LABEL: Record<Recommendation, string> = {
  done: "Validé",
  express: "Test express conseillé",
  start: "À étudier",
  later: "Plus tard",
};

const link = "text-text underline decoration-border underline-offset-4 hover:decoration-text";

export function TrackView({ trackId }: { trackId: string }) {
  const track = getTrack(trackId)!;
  const { progress, loaded } = useProgress();
  const c = trackCompletion(progress, track);
  const lvl = trackLevel(progress, track.id);
  const prereq = track.prerequisite ? getTrack(track.prerequisite) : undefined;
  const hoursLeft = track.modules.filter((m) => progress.modules[m.id]?.status !== "valide").reduce((s, m) => s + m.hours, 0);
  const nextUp = track.modules.find((m) => {
    const r = recommendFor(progress, track, m);
    return r === "start" || r === "express";
  });

  if (!loaded) return <PageSkeleton />;

  return (
    <div className="animate-fade" style={trackVars(track.id)}>
      <nav className="mb-6 text-xs text-muted">
        <Link href="/parcours" className="hover:text-text">Parcours</Link>
      </nav>

      <header className="mb-12 rounded-3xl border border-[color-mix(in_oklab,var(--tc)_25%,var(--border))] bg-[linear-gradient(135deg,color-mix(in_oklab,var(--tc)_12%,var(--bg)),var(--bg)_65%)] p-6 sm:p-8">
        <div className="flex items-start gap-5">
          <TrackIcon trackId={track.id} size={56} />
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{track.title}</h1>
            <p className="mt-1 text-sm font-medium text-[var(--tc)]">{track.tagline}</p>
          </div>
          <div className="hidden sm:block">
            <Ring value={c.ratio} size={72} stroke={6} color="var(--tc)">
              <span className="text-sm font-semibold tabular-nums">{Math.round(c.ratio * 100)}%</span>
            </Ring>
          </div>
        </div>
        <p className="mt-5 max-w-2xl text-sm leading-relaxed text-muted">{track.description}</p>
        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted">
          <span>
            <span className="font-semibold text-text tabular-nums">{c.done}</span>/{c.total} modules validés
          </span>
          {c.done === c.total ? (
            <span className="flex items-center gap-1 font-medium text-[var(--tc)]">
              <Check size={13} strokeWidth={2.5} /> Parcours terminé
            </span>
          ) : (
            <span className="flex items-center gap-1">
              <Clock size={13} /> ≈ {hoursLeft} h restantes
            </span>
          )}
          {lvl && (
            <span>
              Niveau estimé : <span className="text-text">{LEVEL_LABEL[lvl]}</span>
            </span>
          )}
          <span>Métiers : {track.jobs.join(", ")}</span>
        </div>
        {!lvl && (
          <p className="mt-4 text-sm text-muted">
            <Link href="/diagnostic" className={link}>Passe le test de positionnement</Link> pour valider directement ce que tu sais déjà.
          </p>
        )}
        {prereq && (
          <p className="mt-2 text-sm text-muted">
            Conseillé avant : <Link href={`/parcours/${prereq.id}`} className={link}>{prereq.title}</Link>
          </p>
        )}
      </header>

      {/* Le chemin : chaque module est une étape reliée à la suivante. */}
      {LEVELS.map((level) => {
        const mods = track.modules.filter((m) => m.level === level);
        if (!mods.length) return null;
        return (
          <section key={level} className="mb-10">
            <p className="mb-4 text-xs font-semibold uppercase tracking-wide text-muted">{LEVEL_LABEL[level]}</p>
            <ol className="relative">
              {mods.map((m, i) => {
                const rec = recommendFor(progress, track, m);
                const mastery = moduleMastery(progress, m);
                const isNext = nextUp?.id === m.id;
                const n = track.modules.indexOf(m) + 1;
                const last = i === mods.length - 1;
                return (
                  <li key={m.id} className="relative pl-14">
                    {!last && (
                      <span
                        className={`absolute left-[19px] top-10 h-[calc(100%-1.5rem)] w-0.5 ${rec === "done" ? "bg-[var(--tc)]" : "bg-surface-2"}`}
                        aria-hidden
                      />
                    )}
                    <span
                      className={`absolute left-0 top-1 grid size-10 place-items-center rounded-full border-2 text-sm font-semibold tabular-nums ${
                        rec === "done"
                          ? "border-[var(--tc)] bg-[var(--tc)] text-white dark:text-black"
                          : isNext
                            ? "border-[var(--tc)] bg-bg text-[var(--tc)] shadow-[0_0_0_5px_color-mix(in_oklab,var(--tc)_16%,transparent)]"
                            : rec === "express"
                              ? "border-[var(--tc)] border-dashed bg-bg text-[var(--tc)]"
                              : "border-border bg-bg text-muted"
                      }`}
                      aria-hidden
                    >
                      {rec === "done" ? <Check size={18} strokeWidth={2.5} /> : rec === "express" ? <Zap size={16} /> : n}
                    </span>
                    <Link
                      href={`/parcours/${track.id}/${m.id}`}
                      className={`group mb-4 block rounded-2xl border p-4 transition-colors ${
                        isNext
                          ? "border-[color-mix(in_oklab,var(--tc)_45%,var(--border))] bg-[color-mix(in_oklab,var(--tc)_6%,var(--bg))]"
                          : "border-border hover:border-[color-mix(in_oklab,var(--tc)_45%,var(--border))]"
                      } ${rec === "later" ? "opacity-60" : ""}`}
                    >
                      <span className="flex items-start justify-between gap-3">
                        <span className="min-w-0">
                          {isNext && <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[var(--tc)]">Prochaine étape</span>}
                          <span className="block font-medium leading-snug">{m.title}</span>
                          <span className="mt-1 block text-sm text-muted">{m.summary}</span>
                        </span>
                        <ArrowRight size={16} className="mt-1 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" />
                      </span>
                      <span className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                        <span>≈ {m.hours} h</span>
                        <span className={rec === "express" || rec === "done" ? "text-[var(--tc)]" : ""}>{REC_LABEL[rec]}</span>
                        {mastery !== null && (
                          <span className="flex items-center gap-1.5">
                            <span className="h-1 w-14 overflow-hidden rounded-full bg-surface-2">
                              <span className="block h-full rounded-full bg-[var(--tc)]" style={{ width: `${mastery}%` }} />
                            </span>
                            <span className="tabular-nums">{mastery} %</span>
                          </span>
                        )}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}

      <section className="mt-16">
        <SectionTitle>Certifications, dans l&apos;ordre conseillé</SectionTitle>
        <ol className="grid gap-3 sm:grid-cols-2">
          {track.certPath.map((step, i) => (
            <li key={step.title} className="rounded-2xl border border-border p-4">
              <p className="flex items-center gap-2 font-medium">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[color-mix(in_oklab,var(--tc)_14%,transparent)] text-xs font-semibold text-[var(--tc)]">
                  {i + 1}
                </span>
                {step.title}
              </p>
              <p className="mt-1.5 text-sm text-muted">{step.note}</p>
              <ul className="mt-3 flex flex-col gap-1 text-sm">
                {step.certIds.map((id) => {
                  const cert = certifications.find((x) => x.id === id)!;
                  return (
                    <li key={id}>
                      <Link href={`/certifications/${id}`} className={link}>{cert.name}</Link>
                      <span className="text-muted"> · {cert.priceDisplay}</span>
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
