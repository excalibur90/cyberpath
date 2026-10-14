"use client";

import { ArrowRight, ClipboardCheck } from "lucide-react";
import Link from "next/link";
import { useProgress } from "@/components/ProgressProvider";
import { Bar, Ring } from "@/components/visual";
import { certifications } from "@/data/certifications";
import { getExam } from "@/data/exams";
import { READINESS_LABEL, certReadiness } from "@/lib/readiness";

const tone = (score: number, pass: number) => (score >= pass ? "var(--success)" : score >= pass - 25 ? "var(--warning)" : "var(--danger)");

/** Préparation détaillée à une certification : score global, verdict et domaines à renforcer. */
export function Readiness({ certId }: { certId: string }) {
  const { progress, loaded } = useProgress();
  const def = getExam(certId);
  if (!def || !loaded) return null;
  const r = certReadiness(progress, def);
  const s = READINESS_LABEL[r.status];
  const ordered = [...r.domains].sort((a, b) => a.score - b.score);

  return (
    <section className="mb-14 rounded-3xl border border-border p-6 sm:p-8">
      <div className="flex flex-wrap items-center gap-6">
        <Ring value={r.overall / 100} size={88} stroke={7} color={s.tone}>
          <span className="text-lg font-semibold tabular-nums">{r.overall} %</span>
        </Ring>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted">Ta préparation · seuil indicatif de réussite {def.passPercent} %</p>
          <p className="mt-1 text-xl font-semibold tracking-tight" style={{ color: s.tone }}>
            {s.label}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-muted">{s.advice}</p>
        </div>
        <Link
          href={`/certifications/${certId}/examen`}
          className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium transition-colors hover:border-text"
        >
          <ClipboardCheck size={16} /> {r.attempts ? "Nouvel examen blanc" : "Premier examen blanc"}
        </Link>
      </div>

      <ul className="mt-8 grid gap-5">
        {ordered.map((d) => (
          <li key={d.name}>
            <div className="flex items-baseline justify-between gap-4 text-sm">
              <span className="font-medium">
                {d.name} <span className="text-xs font-normal text-muted">· {d.weight} % de l&apos;examen</span>
              </span>
              <span className="tabular-nums font-medium">{d.score} %</span>
            </div>
            <Bar value={d.score} color={tone(d.score, def.passPercent)} className="mt-2" />
            <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
              <span>Modules {d.coverage} %</span>
              <span>{d.exam === null ? "pas encore d'examen blanc" : `examens blancs ${d.exam} %`}</span>
              {d.weakest && (
                <Link href={`/parcours/${d.weakest.track.id}/${d.weakest.module.id}`} className="inline-flex items-center gap-1 text-text hover:text-accent">
                  À travailler : {d.weakest.module.title} <ArrowRight size={12} />
                </Link>
              )}
            </p>
          </li>
        ))}
      </ul>

      <p className="mt-8 text-xs leading-relaxed text-muted">
        Calcul : pour chaque domaine officiel, la maîtrise des notions des modules liés (un module validé compte au moins 80 %), et tes{" "}
        {r.attempts > 3 ? "3 derniers examens blancs" : "examens blancs"} à parts égales quand il y en a. Indicatif : les questions de l&apos;examen réel sont différentes.
      </p>
    </section>
  );
}

/** Version courte pour l'accueil. */
export function ReadinessCard({ certId }: { certId: string }) {
  const { progress } = useProgress();
  const def = getExam(certId);
  const cert = certifications.find((c) => c.id === certId);
  if (!def || !cert) return null;
  const r = certReadiness(progress, def);
  const s = READINESS_LABEL[r.status];
  const weakest = [...r.domains].sort((a, b) => a.score - b.score)[0];
  const short = cert.name.replace(/\s*\(.*\)$/, "");

  return (
    <Link
      href={`/certifications/${certId}`}
      className="group flex items-center gap-5 rounded-2xl border border-border p-5 transition-colors hover:border-[color-mix(in_oklab,var(--accent)_50%,var(--border))]"
    >
      <Ring value={r.overall / 100} size={60} stroke={5} color={s.tone}>
        <span className="text-xs font-semibold tabular-nums">{r.overall} %</span>
      </Ring>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted">Préparation · {short}</p>
        <p className="mt-0.5 font-medium" style={{ color: s.tone }}>
          {s.label}
        </p>
        {weakest && weakest.score < def.passPercent && (
          <p className="mt-0.5 truncate text-xs text-muted">
            Domaine le plus faible : {weakest.name} ({weakest.score} %)
          </p>
        )}
      </div>
      <ArrowRight size={16} className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}
