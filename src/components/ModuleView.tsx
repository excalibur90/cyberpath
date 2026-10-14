"use client";

import { ArrowLeft, ArrowRight, BookOpen, Check, Dumbbell, MessageCircleQuestion, Repeat, Trophy, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChatPanel, type TutorMode } from "@/components/ChatPanel";
import { Flashcards } from "@/components/Flashcards";
import { LessonView } from "@/components/LessonView";
import { useProgress } from "@/components/ProgressProvider";
import { QuizView } from "@/components/QuizView";
import { useBank } from "@/components/useBank";
import { PageSkeleton } from "@/components/Skeleton";
import { LevelBadge, StatusBadge, btn } from "@/components/ui";
import { Ring, trackVars } from "@/components/visual";
import { findModule } from "@/data/tracks";
import { labsForModule } from "@/data/labs";
import { CATEGORY_LABEL } from "@/data/veille";
import { XP, buildPlan, conceptKey, moduleMastery, newCardState, recommendFor } from "@/lib/learning";
import type { Progress, VeilleFeed, VeilleItem } from "@/lib/types";

const KIND_LABEL = { cours: "Cours", lab: "Lab", doc: "Documentation", video: "Vidéo" };

const STEPS: { label: string; hint: string; icon: LucideIcon }[] = [
  { label: "Découvrir", hint: "Lire la leçon", icon: BookOpen },
  { label: "Comprendre", hint: "Expliquer chaque notion avec ses mots", icon: MessageCircleQuestion },
  { label: "Pratiquer", hint: "Faire l'exercice et le lab", icon: Dumbbell },
  { label: "Valider", hint: "Réussir le quiz à 80 %", icon: Trophy },
  { label: "Réviser", hint: "Ancrer dans la durée", icon: Repeat },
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

  const explained = new Set(mp?.explained ?? []);
  const done = [
    Boolean(mp?.lessonRead),
    (mp?.tutorTurns ?? 0) > 0 || module.concepts.every((c) => explained.has(c)),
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

  // Technique de Feynman : l'apprenant coche les notions qu'il sait expliquer sans regarder la leçon.
  function toggleExplained(concept: string) {
    const has = explained.has(concept);
    const nextList = has ? [...explained].filter((c) => c !== concept) : [...explained, concept];
    const completes = !has && !done[1] && module.concepts.every((c) => nextList.includes(c));
    const apply = (p: Progress): Progress => ({
      ...p,
      modules: { ...p.modules, [moduleId]: { ...(p.modules[moduleId] ?? { status: "en_cours", attempts: 0 }), explained: nextList } },
    });
    if (completes) award(XP.practice, "notions expliquées", apply);
    else update(apply);
  }

  function startExpress() {
    setValidateMode("express");
    goTo(3);
  }

  // Avant le chargement, la progression est vide : on n'affiche ni « Non commencé » ni la mauvaise étape.
  if (!loaded) return <PageSkeleton />;

  // Après le dernier module d'un parcours, on enchaîne sur la suite du plan (souvent un autre parcours).
  const planNext = next ? undefined : buildPlan(progress).items.find((i) => i.module.id !== moduleId);
  const after = next
    ? { href: `/parcours/${track.id}/${next.id}`, label: "Module suivant", title: next.title }
    : planNext && {
        href: `/parcours/${planNext.track.id}/${planNext.module.id}`,
        label: `Suite de ton plan · ${planNext.track.title.split(" –")[0]}`,
        title: planNext.module.title,
      };

  return (
    <div>
      <nav className="mb-6 text-xs text-muted">
        <Link href="/parcours" className="hover:text-text">Parcours</Link>
        <span className="mx-2">/</span>
        <Link href={`/parcours/${track.id}`} className="hover:text-text">{track.title}</Link>
      </nav>

      <header
        style={trackVars(track.id)}
        className="mb-8 rounded-3xl border border-[color-mix(in_oklab,var(--tc)_25%,var(--border))] bg-[linear-gradient(135deg,color-mix(in_oklab,var(--tc)_11%,var(--bg)),var(--bg)_65%)] p-6 sm:p-8"
      >
        <div className="flex items-start justify-between gap-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="text-xs font-medium text-[var(--tc)]">
                Module {index + 1}/{track.modules.length}
              </span>
              <LevelBadge level={module.level} />
              <span className="text-xs text-muted">≈ {module.hours} h</span>
              <StatusBadge progress={mp} />
            </div>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">{module.title}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">{module.summary}</p>
          </div>
          <div className="hidden shrink-0 sm:block">
            <Ring value={(mastery ?? 0) / 100} size={76} stroke={6} color="var(--tc)">
              <span className="leading-none">
                <span className="block text-base font-semibold tabular-nums">{mastery ?? 0}%</span>
                <span className="text-[10px] text-muted">maîtrise</span>
              </span>
            </Ring>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <span className="text-xs text-muted sm:hidden">Maîtrise {mastery ?? 0} %</span>
          {mp?.status !== "valide" && (
            <button onClick={startExpress} className={btn.secondary} title="8 questions difficiles : si tu réussis, le module est validé">
              Je maîtrise déjà
            </button>
          )}
        </div>
        {rec === "express" && (
          <p className="mt-5 border-l-2 border-[var(--tc)] pl-3 text-sm text-muted">
            D&apos;après ton test de positionnement, ce module est sous ton niveau.{" "}
            <button onClick={startExpress} className="text-text underline underline-offset-4">
              Valide-le par un test express
            </button>
            .
          </p>
        )}
      </header>

      {/* Les 5 étapes, reliées comme un chemin */}
      <ol ref={stepsRef} style={trackVars(track.id)} className="mb-10 grid scroll-mt-20 grid-cols-5 gap-1" aria-label="Étapes du module">
        {STEPS.map((s, i) => {
          const Icon = s.icon;
          const active = current === i;
          return (
            <li key={s.label} className="relative">
              {i > 0 && <span className={`absolute right-1/2 top-5 h-0.5 w-full -translate-y-1/2 ${done[i - 1] ? "bg-[var(--tc)]" : "bg-surface-2"}`} aria-hidden />}
              <button onClick={() => setStep(i)} aria-current={active ? "step" : undefined} title={s.hint} className="relative flex w-full flex-col items-center gap-2 text-center">
                <span
                  className={`grid size-10 place-items-center rounded-full border-2 transition-all ${
                    done[i]
                      ? "border-[var(--tc)] bg-[var(--tc)] text-white dark:text-black"
                      : active
                        ? "border-[var(--tc)] bg-bg text-[var(--tc)] shadow-[0_0_0_4px_color-mix(in_oklab,var(--tc)_18%,transparent)]"
                        : "border-border bg-bg text-muted"
                  }`}
                >
                  {done[i] ? <Check size={18} strokeWidth={2.5} /> : <Icon size={17} />}
                </span>
                <span className={`text-[11px] sm:text-xs ${active ? "font-semibold text-text" : "text-muted"}`}>{s.label}</span>
              </button>
            </li>
          );
        })}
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
          <div style={trackVars(track.id)} className="rounded-2xl border border-border p-5 sm:p-6">
            <h2 className="font-medium">Explique chaque notion avec tes mots</h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
              Sans regarder la leçon, explique la notion à voix haute ou en deux ou trois phrases, comme à un collègue qui débute. Si tu bloques,
              c&apos;est exactement là qu&apos;il faut relire. Coche seulement quand l&apos;explication sort sans hésiter.
            </p>
            <ul className="mt-5 grid gap-2 sm:grid-cols-2">
              {module.concepts.map((c) => {
                const ok = explained.has(c);
                const m = progress.concepts[conceptKey(moduleId, c)]?.mastery;
                return (
                  <li key={c}>
                    <div
                      className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 transition-colors ${
                        ok ? "border-[var(--tc)] bg-[color-mix(in_oklab,var(--tc)_8%,transparent)]" : "border-border"
                      }`}
                    >
                      <button
                        onClick={() => toggleExplained(c)}
                        aria-pressed={ok}
                        aria-label={ok ? `Décocher « ${c} »` : `Je sais expliquer « ${c} »`}
                        className={`grid size-6 shrink-0 place-items-center rounded-md border-2 ${
                          ok ? "border-[var(--tc)] bg-[var(--tc)] text-white dark:text-black" : "border-border hover:border-muted"
                        }`}
                      >
                        {ok && <Check size={14} strokeWidth={3} />}
                      </button>
                      <span className="min-w-0 flex-1 text-sm leading-snug">{c}</span>
                      {m !== undefined && (
                        <span className="shrink-0 text-xs tabular-nums text-muted" title="Maîtrise mesurée par les quiz">
                          {m}
                        </span>
                      )}
                      <button
                        onClick={() => askTutor(`Explique-moi « ${c} » en partant de ce que je sais, puis vérifie que j'ai compris.`, "explain")}
                        className="shrink-0 text-xs text-muted hover:text-text"
                        title="Demander au tuteur"
                      >
                        Tuteur
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 text-xs text-muted">
              {explained.size}/{module.concepts.length} notions expliquées
            </p>
          </div>

          <div className="mt-10">
            <h2 className="text-sm font-medium">Tuteur IA</h2>
            <p className="mb-4 mt-1 text-xs text-muted">Facultatif : pour une explication sur mesure, un exercice ou une simulation d&apos;entretien.</p>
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
          </div>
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

      <nav className="mt-10 grid gap-3 sm:grid-cols-2" aria-label="Modules voisins">
        {prev ? (
          <Link href={`/parcours/${track.id}/${prev.id}`} className="group rounded-2xl border border-border p-4 transition-colors hover:bg-surface-2/50">
            <span className="flex items-center gap-1.5 text-xs text-muted">
              <ArrowLeft size={13} className="transition-transform group-hover:-translate-x-0.5" /> Module précédent
            </span>
            <span className="mt-1 block text-sm font-medium leading-snug">{prev.title}</span>
          </Link>
        ) : (
          <span className="hidden sm:block" />
        )}
        {after && (
          <Link href={after.href} className="group rounded-2xl border border-border p-4 transition-colors hover:bg-surface-2/50 sm:text-right">
            <span className="flex items-center gap-1.5 text-xs text-muted sm:justify-end">
              {after.label} <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
            </span>
            <span className="mt-1 block text-sm font-medium leading-snug">{after.title}</span>
          </Link>
        )}
      </nav>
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
