"use client";

import Link from "next/link";
import { useState } from "react";
import { useProgress } from "@/components/ProgressProvider";
import { LevelBadge, PageHeader, ProgressBar, btn, card } from "@/components/ui";
import { diagnosticQuestions as rawQuestions, type DiagnosticQuestion } from "@/data/diagnostic";
import { tracks } from "@/data/tracks";
import { DIAG_PER_TRACK, XP, levelFromTheta, nextTheta, pickDiagnosticQuestion, recommendFor } from "@/lib/learning";
import { LEVEL_LABEL, type Level, type Progress } from "@/lib/types";

/**
 * Mélange les options de façon déterministe (graine = identifiant de la question) :
 * la bonne réponse ne tombe pas toujours au même endroit, et le rendu reste stable.
 */
function shuffleOptions(q: DiagnosticQuestion): DiagnosticQuestion {
  let seed = [...q.id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const random = () => ((seed = (seed * 1103515245 + 12345) >>> 0) % 1000) / 1000;
  const order = q.options.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { ...q, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) };
}

const QUESTIONS = rawQuestions.map(shuffleOptions);
const TOTAL = tracks.length * DIAG_PER_TRACK;

interface TrackState {
  theta: number;
  asked: string[];
  correct: number;
  skipped?: boolean;
}

export default function DiagnosticPage() {
  const { progress, award } = useProgress();
  const [phase, setPhase] = useState<"intro" | "quiz" | "result">("intro");
  const [trackIndex, setTrackIndex] = useState(0);
  const [states, setStates] = useState<Record<string, TrackState>>({});
  const [question, setQuestion] = useState<DiagnosticQuestion | null>(null);
  const [chosen, setChosen] = useState<number | null>(null);

  const track = tracks[trackIndex];
  const state = states[track?.id] ?? { theta: 1, asked: [], correct: 0 };
  const answeredTotal = Object.values(states).reduce((s, t) => s + (t.skipped ? DIAG_PER_TRACK : t.asked.length), 0);

  function begin() {
    const first = pickDiagnosticQuestion(QUESTIONS.filter((q) => q.track === tracks[0].id), new Set(), 1)!;
    setStates({});
    setTrackIndex(0);
    setQuestion(first);
    setChosen(null);
    setPhase("quiz");
  }

  function choose(value: number) {
    if (chosen !== null || !question) return;
    setChosen(value);
    const correct = value === question.answer;
    setStates((s) => {
      const cur = s[track.id] ?? { theta: 1, asked: [], correct: 0 };
      return {
        ...s,
        [track.id]: { theta: nextTheta(cur.theta, correct, cur.asked.length), asked: [...cur.asked, question.id], correct: cur.correct + (correct ? 1 : 0) },
      };
    });
  }

  function advance(nextStates = states) {
    const cur = nextStates[track.id];
    if (cur && !cur.skipped && cur.asked.length < DIAG_PER_TRACK) {
      const q = pickDiagnosticQuestion(QUESTIONS.filter((x) => x.track === track.id), new Set(cur.asked), cur.theta);
      if (q) {
        setQuestion(q);
        setChosen(null);
        return;
      }
    }
    // Parcours suivant.
    const ni = trackIndex + 1;
    if (ni >= tracks.length) return finish(nextStates);
    setTrackIndex(ni);
    setQuestion(pickDiagnosticQuestion(QUESTIONS.filter((x) => x.track === tracks[ni].id), new Set(), 1)!);
    setChosen(null);
  }

  function skipTrack() {
    const next = { ...states, [track.id]: { theta: 0, asked: state.asked, correct: state.correct, skipped: true } };
    setStates(next);
    advance(next);
  }

  function finish(final: Record<string, TrackState>) {
    const levels: Record<string, Level> = {};
    const scores: Record<string, number> = {};
    for (const t of tracks) {
      const s = final[t.id] ?? { theta: 0, asked: [], correct: 0 };
      levels[t.id] = levelFromTheta(s.theta);
      scores[t.id] = Math.round((s.theta / 2) * 100);
    }
    const first = !progress.diagnostic;
    const apply = (p: Progress): Progress => ({ ...p, diagnostic: { date: new Date().toISOString(), scores, levels } });
    award(first ? XP.diagnostic : 0, "test de positionnement", apply);
    setPhase("result");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (phase === "intro") {
    return (
      <div>
        <PageHeader
          title="Test de positionnement"
          subtitle="Un test adaptatif : chaque bonne réponse amène une question plus difficile, chaque erreur une plus simple. 5 questions par parcours suffisent à estimer ton niveau, pour que tu ne perdes pas de temps sur ce que tu sais déjà."
        />
        <div className={`${card} flex flex-col gap-4`}>
          <ul className="flex list-disc flex-col gap-1 pl-5 text-sm">
            <li>{TOTAL} questions, environ 10 minutes, gratuit (aucun appel IA).</li>
            <li>Réponds sans chercher. « Je ne sais pas » vaut mieux qu&apos;une réponse au hasard.</li>
            <li>Si un domaine t&apos;est totalement inconnu, tu peux le passer d&apos;un clic.</li>
            <li>Chaque réponse est expliquée : le test est déjà une séance d&apos;apprentissage.</li>
          </ul>
          {progress.diagnostic && (
            <p className="text-sm text-muted">
              Dernier test le {new Date(progress.diagnostic.date).toLocaleDateString("fr-FR")}. Repasse-le pour mesurer tes progrès : ton plan s&apos;adaptera.
            </p>
          )}
          <button onClick={begin} className={`${btn.primary} self-start`}>Commencer le test</button>
        </div>
      </div>
    );
  }

  if (phase === "result" && progress.diagnostic?.levels) {
    const levels = progress.diagnostic.levels;
    return (
      <div className="animate-fade">
        <PageHeader title="Ton positionnement" subtitle="Ton plan d'étude et le tuteur s'adaptent maintenant à ces niveaux." />
        <div className="grid gap-4 md:grid-cols-2">
          {tracks.map((t) => {
            const lvl = levels[t.id];
            const express = t.modules.filter((m) => recommendFor(progress, t, m) === "express").length;
            const start = t.modules.find((m) => recommendFor(progress, t, m) === "start");
            return (
              <div key={t.id} className={card}>
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold">{t.title}</p>
                  <LevelBadge level={lvl} />
                </div>
                <div className="mt-3">
                  <ProgressBar value={progress.diagnostic!.scores[t.id]} />
                </div>
                <p className="mt-3 text-sm text-muted">
                  {express > 0 ? `${express} module(s) sous ton niveau, à valider par test express. ` : ""}
                  {start ? (
                    <>
                      Point de départ : <Link href={`/parcours/${t.id}/${start.id}`} className="text-accent underline">{start.title}</Link>
                    </>
                  ) : (
                    "Tu es au niveau avancé : vise directement les tests express."
                  )}
                </p>
              </div>
            );
          })}
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href={progress.profile ? "/plan" : "/bienvenue"} className={btn.primary}>
            {progress.profile ? "Voir mon plan adapté →" : "Personnaliser mon parcours →"}
          </Link>
          <button onClick={() => setPhase("intro")} className={btn.ghost}>Refaire le test</button>
        </div>
        <p className="mt-4 text-xs text-muted">
          Niveaux : {Object.values(LEVEL_LABEL).join(" → ")}. Le test est indicatif : les quiz de chaque module affinent ensuite ta maîtrise notion par notion.
        </p>
      </div>
    );
  }

  if (!question) return null;
  const answered = chosen !== null;
  const lastOfTrack = (states[track.id]?.asked.length ?? 0) >= DIAG_PER_TRACK;

  return (
    <div>
      <div className="mb-6">
        <div className="flex items-center justify-between text-sm text-muted">
          <span>
            {track.title} · question {Math.min(state.asked.length + (answered ? 0 : 1), DIAG_PER_TRACK)}/{DIAG_PER_TRACK}
          </span>
          <span>{answeredTotal}/{TOTAL}</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2">
          <div className="h-full bg-accent transition-all" style={{ width: `${(answeredTotal / TOTAL) * 100}%` }} />
        </div>
      </div>

      <div key={question.id} className={`${card} animate-fade`}>
        <p className="text-xs text-muted">Niveau de la question : {LEVEL_LABEL[question.level]}</p>
        <p className="mt-2 text-lg font-medium">{question.question}</p>
        <div className="mt-4 flex flex-col gap-2">
          {[...question.options, "Je ne sais pas"].map((opt, j) => {
            const value = j === question.options.length ? -1 : j;
            let style = "border-border hover:border-muted";
            if (answered && value === question.answer) style = "border-success text-success";
            else if (answered && value === chosen) style = "border-danger text-danger";
            return (
              <button
                key={j}
                onClick={() => choose(value)}
                disabled={answered}
                className={`rounded-lg border px-4 py-3 text-left text-sm transition-colors disabled:cursor-default ${style} ${value === -1 ? "text-muted" : ""}`}
              >
                {opt}
              </button>
            );
          })}
        </div>
        {answered && <p className="animate-fade mt-4 rounded-lg bg-surface-2 p-3 text-sm">{question.explanation}</p>}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <button onClick={skipTrack} className={btn.ghost}>Je ne connais rien à ce domaine →</button>
          {answered && (
            <button onClick={() => advance()} className={btn.primary} autoFocus>
              {lastOfTrack ? (trackIndex + 1 < tracks.length ? `Parcours suivant : ${tracks[trackIndex + 1].title.split(" –")[0]} →` : "Voir mon résultat") : "Question suivante →"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
