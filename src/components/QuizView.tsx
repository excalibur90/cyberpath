"use client";

import { useEffect, useRef, useState } from "react";
import { useProgress } from "@/components/ProgressProvider";
import { ConceptChip, btn } from "@/components/ui";
import type { useBank } from "@/components/useBank";
import { questionsForModules } from "@/data/questions";
import { postJson } from "@/lib/client";
import { XP, bankExhausted, conceptKey, newCardState, pickQuestions, updateMastery } from "@/lib/learning";
import { costHint } from "@/lib/pricing";
import type { BankQuestion, Grade, Module, OpenQuestion, Progress, Track } from "@/lib/types";

export const PASS_SCORE = 80;
// En mode quiz, le QCM compte pour 80 % de la note et la question ouverte pour 20 %.
const MCQ_WEIGHT = 0.8;
const LEVEL_NAME = ["", "Bases", "Application", "Avancé"];

type Phase = "intro" | "mcq" | "open" | "result";

export function QuizView({
  track,
  module,
  mode,
  bankState,
  onAskTutor,
}: {
  track: Track;
  module: Module;
  mode: "quiz" | "express";
  bankState: ReturnType<typeof useBank>;
  onAskTutor: (text: string) => void;
}) {
  const { progress, settings, update, award } = useProgress();
  const { bank, loading, generating, error: bankError, generate, preparing } = bankState;
  const [phase, setPhase] = useState<Phase>("intro");
  const [questions, setQuestions] = useState<BankQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [open, setOpen] = useState<OpenQuestion | null>(null);
  const [openAnswer, setOpenAnswer] = useState("");
  const [grade, setGrade] = useState<Grade | null>(null);
  const [grading, setGrading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ total: number; passed: boolean; perConcept: Record<string, { ok: number; total: number }> } | null>(null);

  const express = mode === "express";
  const mcqRef = useRef<HTMLDivElement>(null);

  // Clavier : 1 à 4 (ou A à D) pour répondre, Entrée pour passer à la suite.
  useEffect(() => {
    if (phase !== "mcq") return;
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement) return;
      if (!mcqRef.current?.offsetParent) return; // étape masquée : on ne capte rien
      const k = e.key.toLowerCase();
      const n = ["1", "2", "3", "4"].indexOf(k) >= 0 ? Number(k) - 1 : ["a", "b", "c", "d"].indexOf(k);
      if (n >= 0 && answers[index] === undefined) {
        e.preventDefault();
        answer(n);
      } else if (e.key === "Enter" && answers[index] !== undefined) {
        e.preventDefault();
        nextQuestion();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  const hint = (task: "bank" | "grade") => costHint(settings?.provider, settings?.preset, task);
  // Questions fixes du module (rédigées à la main) : elles enrichissent la banque, ou servent seules d'entraînement gratuit.
  const statics: BankQuestion[] = questionsForModules([module.id]).map((q) => ({
    id: q.id,
    level: q.level,
    concept: q.concept,
    question: q.question,
    options: q.options,
    answerIndex: q.answer,
    explanation: q.explanation,
  }));
  const [practice, setPractice] = useState(false);

  function start(practiceOnly = false) {
    if (!bank && !practiceOnly) return;
    const pool = bank
      ? { ...bank, questions: [...bank.questions, ...statics] }
      : { moduleId: module.id, generatedAt: "", questions: statics, open: [], cards: [] };
    const picked = pickQuestions(pool, progress, track, module, practiceOnly ? "quiz" : mode);
    setPractice(practiceOnly);
    setQuestions(picked);
    setAnswers([]);
    setIndex(0);
    setGrade(null);
    setOpenAnswer("");
    setResult(null);
    setError("");
    setOpen(practiceOnly || express || !bank?.open.length ? null : bank.open[Math.floor(Math.random() * bank.open.length)]);
    setPhase("mcq");
  }

  function answer(choice: number) {
    if (answers[index] !== undefined) return;
    const q = questions[index];
    setAnswers((a) => {
      const next = [...a];
      next[index] = choice;
      return next;
    });
    // En mode quiz, la correction est immédiate : c'est le meilleur moment pour apprendre.
    if (!express) {
      const correct = choice === q.answerIndex;
      const now = Date.now();
      award(correct ? XP.correct : XP.wrong, correct ? "bonne réponse" : "effort récompensé", (p) => ({
        ...p,
        concepts: { ...p.concepts, [conceptKey(module.id, q.concept)]: updateMastery(p.concepts[conceptKey(module.id, q.concept)], correct, now) },
      }));
    }
  }

  function nextQuestion() {
    if (index + 1 < questions.length) return setIndex(index + 1);
    if (open) return setPhase("open");
    finish(null);
  }

  async function submitOpen() {
    if (!open) return;
    setGrading(true);
    setError("");
    try {
      const g = await postJson<Grade>("/api/ai/grade", {
        moduleId: module.id,
        question: open.question,
        expectedPoints: open.expectedPoints,
        answer: openAnswer,
      });
      setGrade(g);
      finish(g);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setGrading(false);
    }
  }

  function finish(g: Grade | null) {
    const now = Date.now();
    const correctCount = questions.filter((q, i) => answers[i] === q.answerIndex).length;
    const mcq = (correctCount / questions.length) * 100;
    const total = Math.round(g ? mcq * MCQ_WEIGHT + g.score * (1 - MCQ_WEIGHT) : mcq);
    const passed = total >= PASS_SCORE;
    const perConcept: Record<string, { ok: number; total: number }> = {};
    questions.forEach((q, i) => {
      const c = (perConcept[q.concept] ??= { ok: 0, total: 0 });
      c.total++;
      if (answers[i] === q.answerIndex) c.ok++;
    });
    const weak = Object.entries(perConcept)
      .filter(([, v]) => v.ok < v.total)
      .map(([c]) => c);
    setResult({ total, passed, perConcept });
    setPhase("result");
    // Entraînement sur les questions fixes : la maîtrise a déjà été mise à jour, le module n'est pas validé.
    if (practice) return;

    const alreadyValid = progress.modules[module.id]?.status === "valide";
    let xp = 0;
    if (express) xp += correctCount * XP.correct + (passed ? XP.expressPassed : 0);
    if (passed && !alreadyValid) xp += XP.moduleValidated;

    const apply = (p: Progress): Progress => {
      const concepts = { ...p.concepts };
      if (express) {
        // En test express, la maîtrise n'est mise à jour qu'à la fin (pas de correction pendant le test).
        questions.forEach((q, i) => {
          const k = conceptKey(module.id, q.concept);
          concepts[k] = updateMastery(concepts[k], answers[i] === q.answerIndex, now);
        });
      }
      const cards = { ...p.cards };
      if (passed && bank) for (const c of bank.cards) cards[c.id] ??= newCardState(now);
      const m = p.modules[module.id] ?? { status: "en_cours" as const, attempts: 0 };
      return {
        ...p,
        concepts,
        cards,
        modules: {
          ...p.modules,
          [module.id]: {
            ...m,
            attempts: m.attempts + 1,
            lastScore: total,
            bestScore: Math.max(m.bestScore ?? 0, total),
            status: m.status === "valide" || passed ? "valide" : "en_cours",
            validatedAt: passed && m.status !== "valide" ? new Date(now).toISOString() : m.validatedAt,
            validatedBy: m.status === "valide" ? m.validatedBy : passed ? (express ? "express" : "quiz") : undefined,
            weakConcepts: weak,
            seenQuestions: [...new Set([...(m.seenQuestions ?? []), ...questions.map((q) => q.id)])],
          },
        },
      };
    };

    if (xp) award(xp, passed && !alreadyValid ? "module validé" : "test terminé", apply);
    else update(apply);
  }

  // ───────────── Rendu ─────────────

  if (loading) return <p className="text-sm text-muted">Chargement…</p>;

  if (phase === "intro") {
    return (
      <div className="py-4">
        <p className="font-medium">{express ? "Test express" : "Quiz de validation"}</p>
        <p className="mt-2 max-w-lg text-sm text-muted">
          {express
            ? "8 questions difficiles, sans correction pendant le test. Si tu obtiens 80 %, le module est validé directement : pas besoin de refaire ce que tu sais déjà."
            : "6 questions choisies selon tes points faibles, corrigées immédiatement, puis 1 question ouverte corrigée par l'IA. Le module est validé à 80 %."}
        </p>
        {!bank ? (
          <>
            <p className="mt-4 max-w-md text-xs text-muted">
              La banque de questions de ce module n&apos;existe pas encore. Elle est générée une seule fois (12 questions, 3 questions ouvertes, 10
              cartes de révision), puis chaque quiz est gratuit.
            </p>
            {preparing && (
              <p className="mt-3 border-l-2 border-accent pl-3 text-sm">
                Cette banque est en préparation à moitié prix (lot lancé depuis ton plan). Reviens dans quelques minutes, ou génère-la tout de suite au
                tarif normal.
              </p>
            )}
            {bankError && <p className="mt-3 text-sm text-danger">{bankError}</p>}
            <div className="mt-5 flex flex-wrap gap-3">
              <button onClick={() => generate()} disabled={generating} className={preparing ? btn.secondary : btn.primary}>
                {generating ? "Préparation de la banque…" : "Préparer la banque de questions"}
                {!generating && <span className="text-xs opacity-70">{hint("bank")}</span>}
              </button>
              {!express && statics.length > 0 && (
                <button onClick={() => start(true)} className={btn.secondary}>
                  S&apos;entraîner sur {statics.length} questions de base <span className="text-xs opacity-70">gratuit</span>
                </button>
              )}
            </div>
          </>
        ) : (
          <button onClick={() => start()} className={`${btn.primary} mt-5`}>
            {express ? "Commencer le test express" : "Commencer le quiz"} <span className="text-xs opacity-70">gratuit</span>
          </button>
        )}
      </div>
    );
  }

  if (phase === "mcq") {
    const q = questions[index];
    const chosen = answers[index];
    const revealed = !express && chosen !== undefined;
    return (
      <div ref={mcqRef}>
        <div className="mb-4 flex items-center justify-between gap-3 text-sm text-muted">
          <span>
            Question {index + 1}/{questions.length}
            {open && " · puis 1 question ouverte"}
          </span>
          <span className="flex items-center gap-2">
            <span className="text-xs">{LEVEL_NAME[q.level]}</span>
            <span className="text-xs">· {q.concept}</span>
          </span>
        </div>
        <div className="mb-8 h-0.5 overflow-hidden rounded-full bg-surface-2">
          <div className="h-full bg-accent transition-all" style={{ width: `${(index / questions.length) * 100}%` }} />
        </div>
        <div key={q.id} className="animate-fade">
          <p className="whitespace-pre-wrap text-lg leading-relaxed">{q.question}</p>
          <div className="mt-6 flex flex-col gap-2">
            {q.options.map((opt, j) => {
              let style = "border-border hover:border-muted";
              if (revealed && j === q.answerIndex) style = "border-success text-success";
              else if (revealed && j === chosen) style = "border-danger text-danger";
              else if (chosen === j) style = "border-text";
              return (
                <button
                  key={j}
                  onClick={() => answer(j)}
                  disabled={chosen !== undefined}
                  className={`flex gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors disabled:cursor-default ${style}`}
                >
                  <span className="font-mono text-muted">{String.fromCharCode(65 + j)}</span>
                  <span className="whitespace-pre-wrap">{opt}</span>
                </button>
              );
            })}
          </div>
          {revealed && (
            <div className="animate-fade mt-6 border-l-2 border-border pl-4 text-sm">
              <p className={`font-medium ${chosen === q.answerIndex ? "text-success" : "text-danger"}`}>
                {chosen === q.answerIndex ? "Exact" : "Pas tout à fait"}
              </p>
              <p className="mt-1 leading-relaxed text-muted">{q.explanation}</p>
              {chosen !== q.answerIndex && (
                <button
                  onClick={() => onAskTutor(`Je me suis trompé sur cette question :\n« ${q.question} »\nJ'ai répondu « ${q.options[chosen]} ». Peux-tu m'aider à comprendre mon erreur ?`)}
                  className="mt-2 text-xs text-text underline underline-offset-4"
                >
                  Comprendre mon erreur avec le tuteur
                </button>
              )}
            </div>
          )}
          {chosen === undefined && <p className="mt-6 text-xs text-muted">Raccourcis : 1 à 4 pour répondre, Entrée pour continuer.</p>}
          {chosen !== undefined && (
            <button onClick={nextQuestion} className={`${btn.primary} mt-8`}>
              {index + 1 < questions.length ? "Question suivante →" : open ? "Question ouverte →" : "Voir mon résultat"}
            </button>
          )}
        </div>
      </div>
    );
  }

  if (phase === "open" && open) {
    return (
      <div className="animate-fade">
        <p className="text-sm text-muted">Question ouverte · explique avec tes mots, comme à un collègue</p>
        <p className="mt-2 whitespace-pre-wrap text-lg leading-relaxed">{open.question}</p>
        <textarea
          value={openAnswer}
          onChange={(e) => setOpenAnswer(e.target.value)}
          rows={7}
          autoFocus
          className="mt-6 w-full resize-y rounded-md border border-border bg-bg px-3 py-2 text-sm outline-none focus:border-text"
        />
        {error && <p className="mt-2 text-sm text-danger">{error}</p>}
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button onClick={submitOpen} disabled={grading || openAnswer.trim().length < 10} className={btn.primary}>
            {grading ? "Correction…" : "Faire corriger"} {!grading && <span className="text-xs opacity-70">{hint("grade")}</span>}
          </button>
          <button onClick={() => finish(null)} disabled={grading} className={btn.ghost}>
            Passer (note sur le QCM seul)
          </button>
        </div>
      </div>
    );
  }

  if (phase === "result" && result) {
    const exhausted = bank ? bankExhausted(bank, progress, module.id) : false;
    const weakest = Object.entries(result.perConcept).find(([, v]) => v.ok < v.total)?.[0];
    return (
      <div className="animate-fade flex flex-col gap-8">
        <div>
          <p className={`text-4xl font-semibold tabular-nums tracking-tight ${result.passed ? "text-success" : "text-text"}`}>{result.total} %</p>
          <p className="mt-2 text-sm">
            {practice
              ? "Entraînement terminé : ta maîtrise des notions est mise à jour. Pour valider le module, il faut la banque complète."
              : result.passed
                ? express
                  ? "Test express réussi : module validé sans le refaire."
                  : "Module validé."
                : `Encore un effort : il faut ${PASS_SCORE} %.`}
          </p>
          {!result.passed && express && <p className="mt-1 text-sm text-muted">Pas de souci : suis le module normalement, tu iras vite sur ce que tu sais déjà.</p>}
        </div>

        <div>
          <p className="mb-3 text-xs text-muted">Résultat par notion</p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(result.perConcept).map(([c, v]) => (
              <ConceptChip key={c} label={`${c} · ${v.ok}/${v.total}`} mastery={progress.concepts[conceptKey(module.id, c)]?.mastery} />
            ))}
          </div>
        </div>

        {express && (
          <details className="text-sm">
            <summary className="cursor-pointer text-muted hover:text-text">Voir la correction détaillée</summary>
            <ol className="mt-3 flex list-decimal flex-col gap-3 pl-5">
              {questions.map((q, i) => (
                <li key={q.id}>
                  <p className="font-medium">{q.question}</p>
                  <p className={answers[i] === q.answerIndex ? "text-success" : "text-danger"}>
                    Ta réponse : {q.options[answers[i]] ?? "—"} {answers[i] === q.answerIndex ? "✓" : `✗ (bonne réponse : ${q.options[q.answerIndex]})`}
                  </p>
                  <p className="text-muted">{q.explanation}</p>
                </li>
              ))}
            </ol>
          </details>
        )}

        {grade && (
          <div className="border-l-2 border-border pl-4 text-sm">
            <p className="font-medium">Question ouverte : {grade.score}/100</p>
            <p className="mt-1 whitespace-pre-wrap">{grade.feedback}</p>
            {grade.missing.length > 0 && (
              <ul className="mt-2 list-disc pl-5 text-muted">
                {grade.missing.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <button onClick={() => start(practice)} className={btn.primary}>{express ? "Refaire un test express" : "Nouveau quiz"}</button>
          {weakest && (
            <button onClick={() => onAskTutor(`Je dois retravailler la notion « ${weakest} ». Explique-la-moi en partant de mes erreurs, puis vérifie que j'ai compris.`)} className={btn.secondary}>
              Retravailler « {weakest} » avec le tuteur
            </button>
          )}
          {exhausted && (
            <button onClick={() => generate(true)} disabled={generating} className={btn.secondary}>
              {generating ? "Ajout de questions…" : `Ajouter de nouvelles questions (${hint("bank")})`}
            </button>
          )}
        </div>
        {bankError && <p className="text-sm text-danger">{bankError}</p>}
      </div>
    );
  }

  return null;
}
