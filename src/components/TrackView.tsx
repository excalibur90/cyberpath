"use client";

import Link from "next/link";
import { useProgress } from "@/components/ProgressProvider";
import { PageHeader, ProgressBar, SectionTitle } from "@/components/ui";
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
  const { progress } = useProgress();
  const c = trackCompletion(progress, track);
  const lvl = trackLevel(progress, track.id);
  const prereq = track.prerequisite ? getTrack(track.prerequisite) : undefined;
  const nextUp = track.modules.find((m) => {
    const r = recommendFor(progress, track, m);
    return r === "start" || r === "express";
  });

  return (
    <div className="animate-fade">
      <nav className="mb-6 text-xs text-muted">
        <Link href="/parcours" className="hover:text-text">Parcours</Link>
      </nav>
      <PageHeader title={track.title} subtitle={track.description} />

      <div className="mb-14 grid gap-8 sm:grid-cols-2">
        <div>
          <ProgressBar value={c.ratio * 100} label={`${c.done} module(s) validé(s) sur ${c.total}`} />
          <p className="mt-4 text-sm text-muted">
            {lvl ? (
              <>Niveau estimé : <span className="text-text">{LEVEL_LABEL[lvl]}</span>. Les modules en dessous se valident par test express.</>
            ) : (
              <>
                <Link href="/diagnostic" className={link}>Passe le test de positionnement</Link> pour savoir quels modules valider directement.
              </>
            )}
          </p>
          {prereq && (
            <p className="mt-2 text-sm text-muted">
              Conseillé avant : <Link href={`/parcours/${prereq.id}`} className={link}>{prereq.title}</Link>
            </p>
          )}
        </div>
        <div>
          <p className="text-xs text-muted">Métiers visés</p>
          <p className="mt-1.5 text-sm leading-relaxed">{track.jobs.join(" · ")}</p>
        </div>
      </div>

      {LEVELS.map((level) => {
        const mods = track.modules.filter((m) => m.level === level);
        if (!mods.length) return null;
        return (
          <section key={level} className="mb-12">
            <SectionTitle>{LEVEL_LABEL[level]}</SectionTitle>
            <ol className="divide-y divide-border border-y border-border">
              {mods.map((m) => {
                const rec = recommendFor(progress, track, m);
                const mastery = moduleMastery(progress, m);
                const isNext = nextUp?.id === m.id;
                return (
                  <li key={m.id}>
                    <Link href={`/parcours/${track.id}/${m.id}`} className={`group flex gap-4 py-5 ${rec === "later" ? "opacity-60" : ""}`}>
                      <span className={`w-5 shrink-0 pt-0.5 text-right text-sm tabular-nums ${rec === "done" ? "text-success" : "text-muted"}`}>
                        {rec === "done" ? "✓" : track.modules.indexOf(m) + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-baseline gap-x-3">
                          <span className="font-medium group-hover:text-accent">{m.title}</span>
                          {isNext && <span className="text-xs text-accent">prochaine étape</span>}
                        </span>
                        <span className="mt-1 block text-sm text-muted">{m.summary}</span>
                        <span className="mt-2 flex flex-wrap gap-x-4 text-xs text-muted">
                          <span>≈ {m.hours} h</span>
                          <span className={rec === "express" ? "text-accent" : ""}>{REC_LABEL[rec]}</span>
                          {mastery !== null && <span className="tabular-nums">maîtrise {mastery} %</span>}
                        </span>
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
        <ol className="divide-y divide-border border-y border-border">
          {track.certPath.map((step, i) => (
            <li key={step.title} className="flex gap-4 py-5">
              <span className="w-5 shrink-0 pt-0.5 text-right text-sm tabular-nums text-muted">{i + 1}</span>
              <div className="min-w-0">
                <p className="font-medium">{step.title}</p>
                <p className="mt-1 text-sm text-muted">{step.note}</p>
                <ul className="mt-2 flex flex-col gap-1 text-sm">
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
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
