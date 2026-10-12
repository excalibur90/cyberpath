"use client";

import { CircleCheck, CircleX, RotateCcw, Trophy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useProgress } from "@/components/ProgressProvider";
import { ConceptChip, btn } from "@/components/ui";
import { Ring, trackVars } from "@/components/visual";
import type { useBank } from "@/components/useBank";
import { postJson } from "@/lib/client";
import { XP, bankExhausted, conceptKey, newCardState, pickQuestions, updateMastery } from "@/lib/learning";
import { costHint } from "@/lib/pricing";
import type { BankQuestion, Grade, Module, OpenQuestion, Progress, Track } from "@/lib/types";

export const PASS_SCORE = 80;
// En mode quiz, le QCM compte pour 80 % de la note et la question ouverte pour 20 %.
const MCQ_WEIGHT = 0.8;
const LEVEL_NAME = ["", "Bases", "Application", "Avancé"];
const MIN_TO_VALIDATE = 6;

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
  const { bank, loading, generating, error: bankError, extend } = bankState;
  const [phase, setPhase] = useState<Phase>("intro");
  const [questions, setQuestions] = useState<BankQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [open, setOpen] = useState<OpenQuestion | null>(null);
  const [openAnswer, setOpenAnswer] = useState("");
  const [grade, setGrade] = useState<Grade | null>(null);
  const [grading, setGrading] = useState(false);
  // Auto-évaluation : l'apprenant coche les points du corrigé qu'il a couverts (gratuit, sans IA).
  const [selfCheck, setSelfCheck] = useState<boolean[] | null>(null);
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
  // Il faut au moins 6 questions pour valider un module ; en dessous, le quiz sert d'entraînement.
  const canValidate = (bank?.questions.length ?? 0) >= MIN_TO_VALIDATE;
  const [practice, setPractice] = useState(false);

  function start() {
    if (!bank?.questions.length) return;
    const picked = pickQuestions(bank, progress, track, module, mode);
    setPractice(!canValidate);
    setQuestions(picked);
    setAnswers([]);
    setIndex(0);
    setGrade(null);
    setSelfCheck(null);
    setOpenAnswer("");
    setResult(null);
    setError("");
    setOpen(express || !bank.open.length ? null : bank.open[Math.floor(Math.random() * bank.open.length)]);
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

  function submitSelfCheck() {
    if (!open || !selfCheck) return;
    const covered = selfCheck.filter(Boolean).length;
    const g: Grade = {
      score: Math.round((covered / open.expectedPoints.length) * 100),
      feedback: `Auto-évaluation : ${covered} point(s) couvert(s) sur ${open.expectedPoints.length}.`,
      missing: open.expectedPoints.filter((_, i) => !selfCheck[i]),
    };
    setGrade(g);
    finish(g);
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
            : "6 questions choisies selon tes points faibles, corrigées immédiatement, puis 1 question ouverte à comparer au corrigé. Le module est validé à 80 %."}
        </p>
        {!bank?.questions.length ? (
          <p className="mt-4 text-sm text-muted">Les questions de ce module arrivent avec sa leçon.</p>
        ) : (
          <>
            {!canValidate && (
              <p className="mt-4 max-w-md text-xs text-muted">
                Ce module n&apos;a encore que {bank.questions.length} questions : le quiz sert d&apos;entraînement et ne valide pas le module.
              </p>
            )}
            <button onClick={start} className={`${btn.primary} mt-5`}>
              {express ? "Commencer le test express" : "Commencer le quiz"}
            </button>
          </>
        )}
      </div>
    );
  }

  if (phase === "mcq") {
    const q = questions[index];
    const chosen = answers[index];
    const revealed = !express && chosen !== undefined;
    return (
      <div ref={mcqRef} style={trackVars(track.id)}>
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
        <div className="mb-8 flex gap-1" aria-hidden>
          {questions.map((qq, i) => {
            const a = answers[i];
            const tone =
              a === undefined
                ? i === index
                  ? "bg-[color-mix(in_oklab,var(--tc)_45%,var(--surface-2))]"
                  : "bg-surface-2"
                : express
                  ? "bg-[var(--tc)]"
                  : a === qq.answerIndex
                    ? "bg-success"
                    : "bg-danger";
            return <span key={qq.id} className={`h-1.5 flex-1 rounded-full transition-colors ${tone}`} />;
          })}
        </div>
        <div key={q.id} className="animate-fade">
          <p className="whitespace-pre-wrap text-lg leading-relaxed">{q.question}</p>
          <div className="mt-6 flex flex-col gap-2">
            {q.options.map((opt, j) => {
              let style = "border-border hover:border-[var(--tc)] hover:bg-[color-mix(in_oklab,var(--tc)_5%,transparent)]";
              let badge = "border-border text-muted";
              if (revealed && j === q.answerIndex) {
                style = "border-success bg-success-soft";
                badge = "border-success bg-success text-white dark:text-black";
              } else if (revealed && j === chosen) {
                style = "border-danger bg-danger-soft";
                badge = "border-danger bg-danger text-white dark:text-black";
              } else if (chosen === j) {
                style = "border-[var(--tc)]";
                badge = "border-[var(--tc)] bg-[var(--tc)] text-white dark:text-black";
              }
              return (
                <button
                  key={j}
                  onClick={() => answer(j)}
                  disabled={chosen !== undefined}
                  className={`flex items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-sm transition-colors disabled:cursor-default ${style}`}
                >
                  <span className={`grid size-7 shrink-0 place-items-center rounded-lg border text-xs font-semibold ${badge}`}>
                    {revealed && j === q.answerIndex ? <CircleCheck size={15} /> : revealed && j === chosen ? <CircleX size={15} /> : String.fromCharCode(65 + j)}
                  </span>
                  <span className="whitespace-pre-wrap leading-relaxed">{opt}</span>
                </button>
              );
            })}
          </div>
          {revealed && (
            <div className={`animate-fade mt-6 rounded-xl border-l-4 p-4 text-sm ${chosen === q.answerIndex ? "border-success bg-success-soft" : "border-danger bg-danger-soft"}`}>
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
          readOnly={selfCheck !== null}
          rows={7}
          autoFocus
          className="mt-6 w-full resize-y rounded-md border border-border bg-bg px-3 py-2 text-sm outline-none focus:border-text read-only:text-muted"
        />
        {error && <p className="mt-2 text-sm text-danger">{error}</p>}

        {selfCheck ? (
          <div className="animate-fade mt-6">
            <p className="text-sm font-medium">Corrigé : coche les points que ta réponse couvre vraiment</p>
            <ul className="mt-3 flex flex-col gap-2">
              {open.expectedPoints.map((pt, i) => (
                <li key={pt}>
                  <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border px-3 py-2.5 text-sm hover:border-muted">
                    <input
                      type="checkbox"
                      checked={selfCheck[i]}
                      onChange={(e) => setSelfCheck(selfCheck.map((v, j) => (j === i ? e.target.checked : v)))}
                      className="mt-0.5 accent-[var(--text)]"
                    />
                    <span>{pt}</span>
                  </label>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button onClick={submitSelfCheck} className={btn.primary}>
                Valider mon auto-évaluation
              </button>
              <button onClick={submitOpen} disabled={grading} className={btn.ghost}>
                {grading ? "Correction…" : "Faire plutôt corriger par l'IA"} {!grading && <span className="text-xs opacity-70">{hint("grade")}</span>}
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button onClick={() => setSelfCheck(open.expectedPoints.map(() => false))} disabled={openAnswer.trim().length < 10} className={btn.primary}>
              Comparer au corrigé
            </button>
            <button onClick={submitOpen} disabled={grading || openAnswer.trim().length < 10} className={btn.secondary}>
              {grading ? "Correction…" : "Faire corriger par l'IA"} {!grading && <span className="text-xs opacity-70">{hint("grade")}</span>}
            </button>
            <button onClick={() => finish(null)} disabled={grading} className={btn.ghost}>
              Passer
            </button>
          </div>
        )}
      </div>
    );
  }

  if (phase === "result" && result) {
    const exhausted = bank ? bankExhausted(bank, progress, module.id) : false;
    const weakest = Object.entries(result.perConcept).find(([, v]) => v.ok < v.total)?.[0];
    return (
      <div className="animate-fade flex flex-col gap-8" style={trackVars(track.id)}>
        <div className="flex items-center gap-5">
          <Ring value={result.total / 100} size={96} stroke={8} color={result.passed ? "var(--success)" : "var(--tc)"}>
            <span className="leading-none">
              <span className="block text-xl font-semibold tabular-nums">{result.total}%</span>
              <span className="text-[10px] text-muted">objectif {PASS_SCORE}</span>
            </span>
          </Ring>
          <div>
          <p className="flex items-center gap-2 text-lg font-semibold">
            {result.passed ? <Trophy size={20} className="text-success" /> : <RotateCcw size={18} className="text-[var(--tc)]" />}
            {result.passed ? "Bravo !" : "Presque !"}
          </p>
          <p className="mt-1 text-sm">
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
          <button onClick={start} className={btn.primary}>{express ? "Refaire un test express" : "Nouveau quiz"}</button>
          {weakest && (
            <button onClick={() => onAskTutor(`Je dois retravailler la notion « ${weakest} ». Explique-la-moi en partant de mes erreurs, puis vérifie que j'ai compris.`)} className={btn.secondary}>
              Retravailler « {weakest} » avec le tuteur
            </button>
          )}
          {exhausted && (
            <button onClick={extend} disabled={generating} className={btn.secondary}>
              {generating ? "Ajout de questions…" : `Toutes les questions vues : en générer 12 nouvelles avec l'IA (${hint("bank")})`}
            </button>
          )}
        </div>
        {bankError && <p className="text-sm text-danger">{bankError}</p>}
      </div>
    );
  }

  return null;
}
