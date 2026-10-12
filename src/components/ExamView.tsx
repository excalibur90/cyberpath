"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useProgress } from "@/components/ProgressProvider";
import { Kbd, ProgressBar, SectionTitle, btn } from "@/components/ui";
import { certifications } from "@/data/certifications";
import { getExam } from "@/data/exams";
import { findModule } from "@/data/tracks";
import { buildExam, examMinutes, scoreExam, type PlacedQuestion } from "@/lib/exam";
import { conceptKey, updateMastery } from "@/lib/learning";
import type { ExamAttempt, ExamQuestion } from "@/lib/types";

const fmt = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
const link = "text-text underline decoration-border underline-offset-4 hover:decoration-text";
/** Lecture de l'horloge, appelée uniquement depuis des gestionnaires d'événements et des minuteries. */
const clock = () => Date.now();

export function ExamView({ certId }: { certId: string }) {
  const def = getExam(certId)!;
  const cert = certifications.find((c) => c.id === certId)!;
  const { progress, award } = useProgress();
  const [pool, setPool] = useState<ExamQuestion[] | null>(null);
  const [phase, setPhase] = useState<"intro" | "running" | "result">("intro");
  const [format, setFormat] = useState<"court" | "complet">("court");
  const [questions, setQuestions] = useState<PlacedQuestion[]>([]);
  const [answers, setAnswers] = useState<(number | undefined)[]>([]);
  const [flagged, setFlagged] = useState<Set<number>>(new Set());
  const [index, setIndex] = useState(0);
  const [endsAt, setEndsAt] = useState(0);
  const [startedAt, setStartedAt] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const [result, setResult] = useState<(ExamAttempt & { answers: (number | undefined)[] }) | null>(null);
  const submitted = useRef(false);

  useEffect(() => {
    fetch(`/api/exam?certId=${certId}`)
      .then((r) => r.json())
      .then((d: { pool: ExamQuestion[] }) => setPool(d.pool))
      .catch(() => setPool([]));
  }, [certId]);

  const counts = { court: Math.min(20, pool?.length ?? 0), complet: Math.min(def.officialQuestions, pool?.length ?? 0) };
  const history = progress.exams[certId] ?? [];

  function start() {
    if (!pool) return;
    const qs = buildExam(def, pool, counts[format]);
    const now = clock();
    submitted.current = false;
    setQuestions(qs);
    setAnswers(new Array(qs.length).fill(undefined));
    setFlagged(new Set());
    setIndex(0);
    setStartedAt(now);
    setEndsAt(now + examMinutes(def, qs.length) * 60_000);
    setRemaining(examMinutes(def, qs.length) * 60_000);
    setPhase("running");
  }

  function submit() {
    if (submitted.current) return;
    submitted.current = true;
    const now = clock();
    const s = scoreExam(def, questions, answers);
    const attempt: ExamAttempt = { date: new Date(now).toISOString(), format, ...s, durationSec: Math.round((now - startedAt) / 1000) };
    // Les réponses données mettent à jour la maîtrise des notions (poids réduit : pas de correction pendant l'examen).
    award(s.correct * 3, "examen blanc terminé", (p) => {
      const concepts = { ...p.concepts };
      questions.forEach((q, i) => {
        if (answers[i] === undefined) return;
        const k = conceptKey(q.moduleId, q.concept);
        concepts[k] = updateMastery(concepts[k], answers[i] === q.answerIndex, now, 0.5);
      });
      return { ...p, concepts, exams: { ...p.exams, [certId]: [...(p.exams[certId] ?? []), attempt].slice(-20) } };
    });
    setResult({ ...attempt, answers });
    setPhase("result");
    window.scrollTo({ top: 0 });
  }

  // Le chronomètre appelle toujours la dernière version de submit (réponses à jour).
  const submitRef = useRef<() => void>(() => {});
  useEffect(() => {
    submitRef.current = submit;
  });

  // Chronomètre : soumission automatique à la fin du temps.
  useEffect(() => {
    if (phase !== "running") return;
    const t = setInterval(() => {
      const left = endsAt - clock();
      setRemaining(left);
      if (left <= 0) submitRef.current();
    }, 1000);
    return () => clearInterval(t);
  }, [phase, endsAt]);

  function choose(choice: number) {
    setAnswers((a) => {
      const next = [...a];
      next[index] = choice;
      return next;
    });
  }

  function toggleFlag() {
    setFlagged((f) => {
      const next = new Set(f);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }

  // Clavier : 1 à 4 (ou A à D) pour répondre, flèches pour naviguer, M pour marquer.
  useEffect(() => {
    if (phase !== "running") return;
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const k = e.key.toLowerCase();
      const n = ["1", "2", "3", "4"].includes(k) ? Number(k) - 1 : ["a", "b", "c", "d"].indexOf(k);
      if (n >= 0) choose(n);
      else if (e.key === "ArrowRight") setIndex((i) => Math.min(i + 1, questions.length - 1));
      else if (e.key === "ArrowLeft") setIndex((i) => Math.max(i - 1, 0));
      else if (k === "m") toggleFlag();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // ───────────── Accueil de l'examen ─────────────
  if (phase === "intro") {
    return (
      <div className="animate-fade">
        <nav className="mb-6 text-xs text-muted">
          <Link href="/certifications" className="hover:text-text">Certifications</Link>
          <span className="mx-2">/</span>
          <Link href={`/certifications/${certId}`} className="hover:text-text">{cert.name}</Link>
        </nav>
        <h1 className="text-2xl font-semibold tracking-tight">Examen blanc · {cert.name}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          Conditions d&apos;examen : chronomètre, aucune correction avant la fin, seuil de réussite de {def.passPercent} %. Les questions sont tirées des
          modules CyberPath selon la répartition indicative des domaines officiels ; ce ne sont pas les questions réelles.
        </p>

        {!pool ? (
          <p className="mt-10 text-sm text-muted">Chargement des questions…</p>
        ) : (
          <>
            <div className="mt-10 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Format">
              {(["court", "complet"] as const).map((f) => (
                <button
                  key={f}
                  role="radio"
                  aria-checked={format === f}
                  onClick={() => setFormat(f)}
                  disabled={counts[f] === 0}
                  className={`rounded-md border px-4 py-3 text-left text-sm ${format === f ? "border-text" : "border-border hover:border-muted"}`}
                >
                  <span className="font-medium">{f === "court" ? "Format court" : "Format complet"}</span>
                  <span className="mt-0.5 block text-muted">
                    {counts[f]} questions · {examMinutes(def, counts[f])} min
                    {f === "complet" && counts.complet < def.officialQuestions && ` (l'officiel en compte ${def.officialQuestions})`}
                  </span>
                </button>
              ))}
            </div>
            <button onClick={start} disabled={!counts[format]} className={`${btn.primary} mt-6`}>
              Commencer l&apos;examen
            </button>
            <p className="mt-3 text-xs text-muted">
              Réserve : {pool.length} questions. Elle grandit à chaque banque de module générée. Raccourcis : <Kbd>1</Kbd>–<Kbd>4</Kbd> répondre,{" "}
              <Kbd>←</Kbd> <Kbd>→</Kbd> naviguer, <Kbd>M</Kbd> marquer.
            </p>

            <section className="mt-14">
              <SectionTitle>Domaines évalués</SectionTitle>
              <ul className="divide-y divide-border border-y border-border text-sm">
                {def.domains.map((d) => (
                  <li key={d.name} className="flex items-baseline justify-between gap-4 py-2.5">
                    <span>{d.name}</span>
                    <span className="shrink-0 tabular-nums text-muted">{d.weight} %</span>
                  </li>
                ))}
              </ul>
            </section>

            {history.length > 0 && (
              <section className="mt-14">
                <SectionTitle>Tes tentatives</SectionTitle>
                <ul className="divide-y divide-border border-y border-border text-sm">
                  {[...history].reverse().slice(0, 6).map((h) => (
                    <li key={h.date} className="flex items-baseline justify-between gap-4 py-2.5">
                      <span className="text-muted">
                        {new Date(h.date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })} · {h.format} · {h.total} questions
                      </span>
                      <span className={`tabular-nums ${h.passed ? "text-success" : ""}`}>{h.score} %</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </div>
    );
  }

  // ───────────── Résultats ─────────────
  if (phase === "result" && result) {
    const mistakes = questions.map((q, i) => ({ q, given: result.answers[i] })).filter(({ q, given }) => given !== q.answerIndex);
    const byModule: Record<string, number> = {};
    for (const { q } of mistakes) byModule[q.moduleId] = (byModule[q.moduleId] ?? 0) + 1;
    const toReview = Object.entries(byModule)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id, n]) => ({ found: findModule(id)!, n }));
    return (
      <div className="animate-fade">
        <p className="text-xs text-muted">Examen blanc · {cert.name}</p>
        <p className={`mt-3 text-5xl font-semibold tabular-nums tracking-tight ${result.passed ? "text-success" : ""}`}>{result.score} %</p>
        <p className="mt-2 text-sm">
          {result.passed ? "Réussi" : "Pas encore"} · seuil {def.passPercent} % · {result.correct}/{result.total} bonnes réponses · {fmt(result.durationSec * 1000)}
        </p>

        <section className="mt-12">
          <SectionTitle>Par domaine</SectionTitle>
          <div className="flex flex-col gap-4">
            {result.perDomain.map((d) => (
              <ProgressBar key={d.name} value={(d.correct / d.total) * 100} label={`${d.name} · ${d.correct}/${d.total}`} />
            ))}
          </div>
        </section>

        {toReview.length > 0 && (
          <section className="mt-12">
            <SectionTitle>À revoir en priorité</SectionTitle>
            <ul className="divide-y divide-border border-y border-border text-sm">
              {toReview.map(({ found, n }) => (
                <li key={found.module.id}>
                  <Link href={`/parcours/${found.track.id}/${found.module.id}`} className="flex items-baseline justify-between gap-4 py-2.5 hover:text-accent">
                    <span>{found.module.title}</span>
                    <span className="shrink-0 text-xs text-muted">{n} erreur(s)</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {mistakes.length > 0 && (
          <details className="mt-12 text-sm">
            <summary className="cursor-pointer text-muted hover:text-text">Revoir les {mistakes.length} erreur(s)</summary>
            <ol className="mt-4 flex flex-col gap-6">
              {mistakes.map(({ q, given }) => (
                <li key={q.id} className="border-l-2 border-border pl-4">
                  <p className="font-medium leading-relaxed">{q.question}</p>
                  <p className="mt-1 text-danger">Ta réponse : {given === undefined ? "aucune" : q.options[given]}</p>
                  <p className="text-success">Bonne réponse : {q.options[q.answerIndex]}</p>
                  <p className="mt-1 leading-relaxed text-muted">{q.explanation}</p>
                </li>
              ))}
            </ol>
          </details>
        )}

        <div className="mt-12 flex flex-wrap gap-3">
          <button onClick={() => setPhase("intro")} className={btn.primary}>Nouvel examen</button>
          <Link href={`/certifications/${certId}`} className={btn.secondary}>Retour à la certification</Link>
        </div>
      </div>
    );
  }

  // ───────────── Examen en cours ─────────────
  const q = questions[index];
  const answeredCount = answers.filter((a) => a !== undefined).length;
  return (
    <div>
      <div className="sticky top-14 z-10 -mx-5 mb-8 flex items-center justify-between gap-4 border-b border-border bg-bg px-5 py-3 md:top-0 md:-mx-12 md:px-12">
        <span className="text-sm tabular-nums text-muted">
          Question {index + 1}/{questions.length} · {answeredCount} répondue(s)
        </span>
        <span className={`font-mono text-sm tabular-nums ${remaining < 120_000 ? "text-danger" : ""}`} aria-label="Temps restant">
          {fmt(remaining)}
        </span>
        <button
          onClick={() => {
            const left = questions.length - answeredCount;
            if (left === 0 || confirm(`Il reste ${left} question(s) sans réponse. Terminer quand même ?`)) submit();
          }}
          className={btn.secondary}
        >
          Terminer
        </button>
      </div>

      <div key={q.id} className="animate-fade">
        <p className="whitespace-pre-wrap text-lg leading-relaxed">{q.question}</p>
        <div className="mt-6 flex flex-col gap-2">
          {q.options.map((opt, j) => (
            <button
              key={j}
              onClick={() => choose(j)}
              className={`flex gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors ${
                answers[index] === j ? "border-text" : "border-border hover:border-muted"
              }`}
            >
              <span className="font-mono text-muted">{String.fromCharCode(65 + j)}</span>
              <span className="whitespace-pre-wrap">{opt}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <button onClick={() => setIndex(Math.max(0, index - 1))} disabled={index === 0} className={`${btn.ghost} -ml-2`}>
          ← Précédente
        </button>
        <button onClick={toggleFlag} className={flagged.has(index) ? "text-sm text-accent" : "text-sm text-muted hover:text-text"}>
          {flagged.has(index) ? "● Marquée pour revoir" : "Marquer pour revoir"}
        </button>
        {index + 1 < questions.length ? (
          <button onClick={() => setIndex(index + 1)} className={btn.primary}>Suivante →</button>
        ) : (
          <button onClick={() => (answeredCount === questions.length || confirm("Il reste des questions sans réponse. Terminer ?")) && submit()} className={btn.primary}>
            Terminer l&apos;examen
          </button>
        )}
      </div>

      <div className="mt-12 flex flex-wrap gap-1.5" aria-label="Accès direct aux questions">
        {questions.map((_, i) => (
          <button
            key={i}
            onClick={() => setIndex(i)}
            aria-label={`Question ${i + 1}`}
            className={`size-8 rounded text-xs tabular-nums ${
              i === index ? "border border-text" : answers[i] !== undefined ? "bg-surface-2" : "border border-border text-muted"
            } ${flagged.has(i) ? "ring-2 ring-accent ring-offset-1 ring-offset-bg" : ""}`}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted">
        <Kbd>1</Kbd>–<Kbd>4</Kbd> répondre · <Kbd>←</Kbd> <Kbd>→</Kbd> naviguer · <Kbd>M</Kbd> marquer · <Link href={`/certifications/${certId}`} className={link}>quitter</Link>
      </p>
    </div>
  );
}
