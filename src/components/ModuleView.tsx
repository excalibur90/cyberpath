"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChatPanel, type TutorMode } from "@/components/ChatPanel";
import { Flashcards } from "@/components/Flashcards";
import { LessonView } from "@/components/LessonView";
import { useProgress } from "@/components/ProgressProvider";
import { QuizView } from "@/components/QuizView";
import { useBank } from "@/components/useBank";
import { ConceptChip, LevelBadge, ProgressBar, StatusBadge, btn } from "@/components/ui";
import { findModule } from "@/data/tracks";
import { labsForModule } from "@/data/labs";
import { CATEGORY_LABEL } from "@/data/veille";
import { XP, conceptKey, moduleMastery, newCardState, recommendFor } from "@/lib/learning";
import type { VeilleFeed, VeilleItem } from "@/lib/types";

const KIND_LABEL = { cours: "Cours", lab: "Lab", doc: "Documentation", video: "Vidéo" };

const STEPS = [
  { label: "Découvrir", hint: "Lire la leçon" },
  { label: "Comprendre", hint: "Échanger avec le tuteur" },
  { label: "Pratiquer", hint: "Faire l'exercice" },
  { label: "Valider", hint: "Réussir le quiz" },
  { label: "Réviser", hint: "Ancrer dans la durée" },
];

export function ModuleView({
  moduleId,
  initialStep,
  initialExpress,
  lesson,
  initialQuestion,
}: {
  moduleId: string;
  initialStep?: number;
  /** Leçon rédigée à l'avance (null si pas encore écrite). */
  lesson: string | null;
  /** Question à proposer au tuteur à l'ouverture (ex. depuis un article de veille). */
  initialQuestion?: string;
  initialExpress?: boolean;
}) {
  const { track, module } = findModule(moduleId)!;
  const { progress, loaded, update, updateModule, award } = useProgress();
  const bankState = useBank(moduleId);
  const [step, setStep] = useState<number | null>(initialExpress ? 3 : (initialStep ?? null));
  const [validateMode, setValidateMode] = useState<"quiz" | "express">(initialExpress ? "express" : "quiz");
  const stepsRef = useRef<HTMLOListElement>(null);
  const [injected, setInjected] = useState<{ id: number; text: string; mode?: TutorMode } | undefined>(
    initialQuestion ? { id: 1, text: initialQuestion, mode: "free" } : undefined,
  );
  const [news, setNews] = useState<VeilleItem[]>([]);
  const [freeReview, setFreeReview] = useState(0);

  const mp = progress.modules[moduleId];
  const index = track.modules.findIndex((m) => m.id === moduleId);
  const prev = track.modules[index - 1];
  const next = track.modules[index + 1];
  const mastery = moduleMastery(progress, module);
  const rec = recommendFor(progress, track, module);
  const moduleCards = bankState.bank?.cards ?? [];
  const moduleLabs = labsForModule(moduleId);
  const cardsInDeck = moduleCards.filter((c) => progress.cards[c.id]);

  const done = [
    Boolean(mp?.lessonRead),
    (mp?.tutorTurns ?? 0) > 0,
    Boolean(mp?.practiceDone),
    mp?.status === "valide",
    cardsInDeck.some((c) => (progress.cards[c.id]?.reviews ?? 0) > 0),
  ];
  const firstIncomplete = Math.max(0, done.findIndex((d) => !d));
  const current = step ?? (done.every(Boolean) ? 4 : firstIncomplete);

  useEffect(() => {
    if (!loaded) return;
    updateModule(moduleId, (m) => ({ ...m, lastVisited: new Date().toISOString() }));
  }, [loaded, moduleId, updateModule]);

  useEffect(() => {
    // Actualités liées à ce module : uniquement depuis le cache local, sans requête réseau.
    fetch("/api/veille?cached=1")
      .then((r) => r.json())
      .then((f: VeilleFeed) => setNews(f.items.filter((i) => i.modules.includes(moduleId)).slice(0, 3)))
      .catch(() => {});
  }, [moduleId]);

  const onRead = useCallback(() => {
    if (progress.modules[moduleId]?.lessonRead) return;
    award(XP.lessonRead, "leçon lue", (p) => ({
      ...p,
      modules: { ...p.modules, [moduleId]: { ...(p.modules[moduleId] ?? { status: "en_cours", attempts: 0 }), lessonRead: true } },
    }));
  }, [progress.modules, moduleId, award]);

  function askTutor(text: string, mode?: TutorMode) {
    setInjected({ id: Date.now(), text, mode });
    setStep(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goTo(i: number) {
    setStep(i);
    stepsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function startExpress() {
    setValidateMode("express");
    goTo(3);
  }

  return (
    <div>
      <nav className="mb-6 text-xs text-muted">
        <Link href="/parcours" className="hover:text-text">Parcours</Link>
        <span className="mx-2">/</span>
        <Link href={`/parcours/${track.id}`} className="hover:text-text">{track.title}</Link>
      </nav>

      <header className="mb-10">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <LevelBadge level={module.level} />
          <span className="text-xs text-muted">≈ {module.hours} h</span>
          <StatusBadge progress={mp} />
        </div>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">{module.title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">{module.summary}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-4">
          <div className="w-44">
            <ProgressBar value={mastery ?? 0} label="Maîtrise" />
          </div>
          {mp?.status !== "valide" && (
            <button onClick={startExpress} className={btn.secondary} title="8 questions difficiles : si tu réussis, le module est validé">
              Je maîtrise déjà
            </button>
          )}
        </div>
        {rec === "express" && (
          <p className="mt-6 border-l-2 border-accent pl-3 text-sm text-muted">
            D&apos;après ton test de positionnement, ce module est sous ton niveau.{" "}
            <button onClick={startExpress} className="text-text underline underline-offset-4">
              Valide-le par un test express
            </button>
            .
          </p>
        )}
      </header>

      {/* Les 5 étapes */}
      <ol ref={stepsRef} className="no-scrollbar mb-8 flex scroll-mt-20 gap-6 overflow-x-auto border-b border-border" aria-label="Étapes du module">
        {STEPS.map((s, i) => (
          <li key={s.label} className="shrink-0">
            <button
              onClick={() => setStep(i)}
              aria-current={current === i ? "step" : undefined}
              title={s.hint}
              className={`-mb-px flex items-center gap-2 border-b-2 pb-3 text-sm transition-colors ${
                current === i ? "border-text font-medium text-text" : "border-transparent text-muted hover:text-text"
              }`}
            >
              <span className={`text-xs tabular-nums ${done[i] ? "text-success" : "text-muted"}`}>{done[i] ? "✓" : i + 1}</span>
              {s.label}
            </button>
          </li>
        ))}
      </ol>

      <div>
        {/* Les étapes restent montées pour ne pas perdre une génération, une conversation ou un quiz en cours. */}
        <section hidden={current !== 0}>
          <details className="mb-8 text-sm" open={!mp?.lessonRead}>
            <summary className="cursor-pointer text-muted hover:text-text">Objectifs du module</summary>
            <ul className="mt-3 flex list-disc flex-col gap-1 pl-5 marker:text-muted">
              {module.objectives.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </details>
          <LessonView module={module} markdown={lesson} onAsk={(t) => askTutor(t, "explain")} onRead={onRead} />
          <NextStep label={STEPS[1].label} onClick={() => goTo(1)} />
        </section>

        <section hidden={current !== 1}>
          <p className="mb-3 text-xs text-muted">Ta maîtrise des notions · clique sur une notion pour la travailler</p>
          <div className="mb-8 flex flex-wrap gap-2">
            {module.concepts.map((c) => (
              <button key={c} onClick={() => askTutor(`Explique-moi « ${c} » en partant de ce que je sais, puis vérifie que j'ai compris.`, "explain")}>
                <ConceptChip label={c} mastery={progress.concepts[conceptKey(moduleId, c)]?.mastery} />
              </button>
            ))}
          </div>
          <ChatPanel
            kind="tutor"
            moduleId={moduleId}
            injected={injected}
            suggestions={[
              `Explique-moi « ${module.concepts[0]} » à partir de zéro`,
              `Quelle est la différence entre ${module.concepts[1]} et ${module.concepts[2]} ?`,
              "Donne-moi un exercice pratique sur ce module",
            ]}
          />
          <NextStep label={STEPS[2].label} onClick={() => goTo(2)} />
        </section>

        <section hidden={current !== 2}>
          <h2 className="text-sm font-medium">Exercice pratique</h2>
          <p className="mt-2 text-sm">{module.practice}</p>
          <p className="mt-2 text-xs text-muted">
            Fais toujours tes manipulations dans un lab ou une machine virtuelle qui t&apos;appartient, jamais sur un système sans autorisation.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={Boolean(mp?.practiceDone)}
                onChange={(e) => {
                  const checked = e.target.checked;
                  if (checked && !mp?.practiceDone)
                    award(XP.practice, "exercice pratique", (p) => ({
                      ...p,
                      modules: { ...p.modules, [moduleId]: { ...(p.modules[moduleId] ?? { status: "en_cours", attempts: 0 }), practiceDone: true } },
                    }));
                  else updateModule(moduleId, (m) => ({ ...m, practiceDone: checked }));
                }}
                className="accent-[var(--accent)]"
              />
              J&apos;ai fait l&apos;exercice
            </label>
            <button onClick={() => askTutor("J'ai fait l'exercice pratique du module. Voici ce que j'ai fait et observé :\n\n", "exercise")} className={btn.secondary}>
              Faire corriger mon travail par le tuteur
            </button>
          </div>

          {moduleLabs.length > 0 && (
            <>
              <h2 className="mt-10 text-sm font-medium">Lab interactif</h2>
              <ul className="mt-3 divide-y divide-border border-y border-border">
                {moduleLabs.map((l) => (
                  <li key={l.id}>
                    <Link href={`/labs/${l.id}`} className="flex items-center justify-between gap-3 py-2.5 text-sm hover:text-accent">
                      <span>
                        {l.title}
                        <span className="ml-2 text-xs text-muted">≈ {l.minutes} min · correction automatique</span>
                      </span>
                      <span className={`shrink-0 text-xs tabular-nums ${progress.labs[l.id] ? "text-success" : "text-muted"}`}>
                        {progress.labs[l.id] ? `${progress.labs[l.id].best} %` : "à faire"}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}

          <h2 className="mt-10 text-sm font-medium">Ressources</h2>
          <ul className="mt-3 divide-y divide-border border-y border-border">
            {module.resources.map((r) => (
              <li key={r.url}>
                <a href={r.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-3 py-2.5 text-sm hover:text-accent">
                  <span>{r.label} ↗</span>
                  <span className="shrink-0 text-xs text-muted">
                    {KIND_LABEL[r.kind]}
                    {!r.free && " · payant en partie"}
                  </span>
                </a>
              </li>
            ))}
          </ul>

          {news.length > 0 && (
            <>
              <h2 className="mt-10 text-sm font-medium">Dans l&apos;actualité</h2>
              <p className="mt-1 text-xs text-muted">Ce module en vrai : lis l&apos;article et demande-toi ce que tu aurais fait.</p>
              <ul className="mt-3 divide-y divide-border border-y border-border">
                {news.map((n) => (
                  <li key={n.id} className="py-2.5 text-sm">
                    <a href={n.link} target="_blank" rel="noopener noreferrer" className="hover:text-accent">{n.title}</a>
                    <p className="mt-0.5 text-xs text-muted">
                      {CATEGORY_LABEL[n.category]} · {n.sourceName} · {n.date.slice(0, 10)}
                    </p>
                  </li>
                ))}
              </ul>
              <Link href="/veille" className="mt-2 inline-block text-xs text-muted hover:text-text">Toute la veille →</Link>
            </>
          )}
          <NextStep label={STEPS[3].label} onClick={() => goTo(3)} />
        </section>

        <section hidden={current !== 3}>
          <div className="mb-8 flex gap-5 text-sm" role="tablist">
            {(
              [
                ["quiz", "Quiz guidé"],
                ["express", "Test express"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                role="tab"
                aria-selected={validateMode === id}
                onClick={() => setValidateMode(id)}
                className={validateMode === id ? "font-medium text-text" : "text-muted hover:text-text"}
              >
                {label}
              </button>
            ))}
          </div>
          <QuizView
            key={validateMode}
            track={track}
            module={module}
            mode={validateMode}
            bankState={bankState}
            onAskTutor={(t) => askTutor(t, "explain")}
          />
          <NextStep label={STEPS[4].label} onClick={() => goTo(4)} />
        </section>

        <section hidden={current !== 4}>
          <h2 className="text-sm font-medium">Cartes de révision</h2>
          <p className="mt-1 text-sm text-muted">
            On oublie environ la moitié de ce qu&apos;on apprend en quelques jours. La révision espacée te repose chaque carte juste avant que tu
            l&apos;oublies : quelques minutes par jour suffisent.
          </p>
          {!moduleCards.length ? (
            <p className="mt-4 text-sm text-muted">
              Les cartes de ce module arrivent avec sa leçon.
            </p>
          ) : (
            <div className="mt-4 flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <span>
                  {cardsInDeck.length}/{moduleCards.length} cartes dans tes révisions
                </span>
                {cardsInDeck.length < moduleCards.length && (
                  <button
                    onClick={() => {
                      const now = Date.now();
                      update((p) => {
                        const cards = { ...p.cards };
                        for (const c of moduleCards) cards[c.id] ??= newCardState(now);
                        return { ...p, cards };
                      });
                    }}
                    className={btn.primary}
                  >
                    Ajouter les cartes à ma révision quotidienne
                  </button>
                )}
                <button onClick={() => setFreeReview((n) => n + 1)} className={btn.secondary}>
                  {freeReview ? "Recommencer" : "Réviser ce module maintenant"}
                </button>
              </div>
              {freeReview > 0 && (
                <Flashcards key={freeReview} deck={moduleCards.map((c) => ({ card: c, moduleId }))} />
              )}
            </div>
          )}
        </section>
      </div>

      <Notes moduleId={moduleId} initial={progress.notes[moduleId] ?? ""} loaded={loaded} />

      <div className="mt-10 flex justify-between gap-4 text-sm">
        {prev ? (
          <Link href={`/parcours/${track.id}/${prev.id}`} className="text-muted hover:text-text">← {prev.title}</Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={`/parcours/${track.id}/${next.id}`} className="text-right text-muted hover:text-text">{next.title} →</Link>
        )}
      </div>
    </div>
  );
}

function Notes({ moduleId, initial, loaded }: { moduleId: string; initial: string; loaded: boolean }) {
  const { update } = useProgress();
  const [text, setText] = useState<string | null>(null);
  const value = text ?? initial;

  function save() {
    if (text === null || text === initial) return;
    update((p) => ({ ...p, notes: { ...p.notes, [moduleId]: text } }));
  }

  return (
    <details className="mt-14 border-t border-border pt-6">
      <summary className="cursor-pointer text-sm text-muted hover:text-text">
        Mes notes {initial && <span className="text-xs">({initial.length} caractères)</span>}
      </summary>
      <textarea
        value={value}
        disabled={!loaded}
        onChange={(e) => setText(e.target.value)}
        onBlur={save}
        rows={6}
        placeholder="Résume avec tes mots, note tes commandes utiles, tes questions… (enregistré automatiquement quand tu cliques ailleurs)"
        className="mt-3 w-full resize-y rounded-md border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
      />
    </details>
  );
}

function NextStep({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <div className="mt-12 flex justify-end border-t border-border pt-6">
      <button onClick={onClick} className={btn.secondary}>
        Étape suivante : {label} →
      </button>
    </div>
  );
}
