"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useProgress } from "@/components/ProgressProvider";
import { LevelBadge, btn } from "@/components/ui";
import { Bar } from "@/components/visual";
import { getLab } from "@/data/labs";
import { findModule } from "@/data/tracks";
import { checkAnswer, generateSubnetLab, type LabAnswer } from "@/lib/labs";
import { seededOrder } from "@/lib/learning";
import { type Dataset, QueryError, type QueryResult, runQuery } from "@/lib/minispl";
import type { Lab, LabTask } from "@/lib/types";

interface TaskState {
  value: LabAnswer;
  status: "idle" | "wrong" | "right" | "revealed";
  errors: number;
  hints: number;
}

const blank = (t: LabTask): TaskState => ({ value: t.type === "multi" ? [] : t.type === "choice" ? -1 : "", status: "idle", errors: 0, hints: 0 });

/** Résultat d'une requête, en tableau (25 lignes au plus). */
function ResultTable({ result }: { result: QueryResult }) {
  return (
    <div className="mt-3">
      <p className="mb-1.5 text-xs text-muted">
        {result.rows.length} résultat{result.rows.length > 1 ? "s" : ""}
        {result.rows.length > 25 ? " (25 premiers affichés)" : ""}
      </p>
      {result.rows.length > 0 && (
        <div className="max-h-80 overflow-auto rounded-lg border border-border">
          <table className="w-full text-left font-mono text-xs">
            <thead className="sticky top-0 bg-surface-2">
              <tr>
                {result.columns.map((c) => (
                  <th key={c} className="whitespace-nowrap px-3 py-1.5 font-medium">{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {result.rows.slice(0, 25).map((r, i) => (
                <tr key={i} className="border-t border-border">
                  {result.columns.map((c) => (
                    <td key={c} className="whitespace-nowrap px-3 py-1.5">{String(r[c] ?? "")}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/** Console libre : interroger l'index du lab sans contrainte, avant ou pendant les tâches. */
function QueryConsole({ dataset }: { dataset: Dataset }) {
  const [query, setQuery] = useState(`index=${dataset.index} | head 10`);
  const [ran, setRan] = useState<{ result?: QueryResult; error?: string } | null>(null);
  const run = (q = query) => {
    try {
      setRan({ result: runQuery(q, dataset) });
    } catch (err) {
      setRan({ error: err instanceof QueryError ? err.message : "Requête impossible à exécuter." });
    }
  };
  return (
    <details className="group mt-6 rounded-lg border border-border">
      <summary className="cursor-pointer select-none px-4 py-3 text-sm font-medium">
        Console libre <span className="font-normal text-muted">· explore l&apos;index {dataset.index} avant de répondre</span>
      </summary>
      <div className="border-t border-border px-4 pb-4 pt-3">
        <p className="text-xs text-muted">Valeurs les plus fréquentes d&apos;un champ :</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {dataset.fields.map((field) => (
            <button
              key={field}
              onClick={() => {
                const q = `index=${dataset.index} | top ${field}`;
                setQuery(q);
                run(q);
              }}
              className="rounded-md border border-border px-2 py-0.5 font-mono text-xs text-muted transition-colors hover:border-text hover:text-text"
            >
              {field}
            </button>
          ))}
        </div>
        <textarea
          value={query}
          rows={2}
          spellCheck={false}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              run();
            }
          }}
          className="mt-3 w-full rounded-md border border-border bg-bg px-3 py-2 font-mono text-sm outline-none focus:border-text"
        />
        <button onClick={() => run()} className={`${btn.ghost} mt-1 text-text`}>
          ▶ Exécuter <span className="text-xs text-muted">(Ctrl+Entrée)</span>
        </button>
        {ran?.error && <p className="mt-2 text-sm text-danger">{ran.error}</p>}
        {ran?.result && <ResultTable result={ran.result} />}
      </div>
    </details>
  );
}

/** Points d'une tâche : 1 du premier coup sans indice, 0,5 après erreurs ou indices, 0 si la solution a été affichée. */
const points = (s: TaskState) => (s.status === "right" ? (s.errors === 0 && s.hints === 0 ? 1 : 0.5) : 0);

export function LabView({ labId }: { labId: string }) {
  const base = getLab(labId)!;
  const found = findModule(base.moduleId)!;
  const { progress, award } = useProgress();
  const [lab, setLab] = useState<Lab | null>(base.generated ? null : base);
  const [states, setStates] = useState<TaskState[]>(base.tasks.map(blank));
  const [saved, setSaved] = useState(false);
  // Change l'ordre des options à chaque nouvelle tentative.
  const [round, setRound] = useState(0);

  function newSeries() {
    const g = generateSubnetLab(base, Math.random);
    setLab(g);
    setStates(g.tasks.map(blank));
    setSaved(false);
  }

  useEffect(() => {
    // Exercice généré : première série tirée au montage (tirage aléatoire hors rendu).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (base.generated) newSeries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!lab) return <p className="text-sm text-muted">Préparation de l&apos;exercice…</p>;

  const solved = states.filter((s) => s.status === "right" || s.status === "revealed").length;
  const done = solved === states.length;
  const score = Math.round((states.reduce((sum, s) => sum + points(s), 0) / lab.tasks.length) * 100);
  const best = progress.labs[lab.id]?.best;

  function patch(i: number, p: Partial<TaskState>) {
    setStates((all) => all.map((s, j) => (j === i ? { ...s, ...p } : s)));
  }

  function check(i: number) {
    const ok = checkAnswer(lab!.tasks[i], states[i].value, lab!.dataset);
    const next = states.map((s, j) => (j === i ? { ...s, status: ok ? ("right" as const) : ("wrong" as const), errors: s.errors + (ok ? 0 : 1) } : s));
    setStates(next);
    if (next.every((s) => s.status === "right" || s.status === "revealed") && !saved) finish(next);
  }

  function reveal(i: number) {
    const next = states.map((s, j) => (j === i ? { ...s, status: "revealed" as const } : s));
    setStates(next);
    if (next.every((s) => s.status === "right" || s.status === "revealed") && !saved) finish(next);
  }

  function finish(final: TaskState[]) {
    setSaved(true);
    const s = Math.round((final.reduce((sum, t) => sum + points(t), 0) / lab!.tasks.length) * 100);
    const now = new Date().toISOString();
    award(Math.round(s / 2), "lab terminé", (p) => {
      const prev = p.labs[lab!.id];
      return {
        ...p,
        labs: { ...p.labs, [lab!.id]: { attempts: (prev?.attempts ?? 0) + 1, best: Math.max(prev?.best ?? 0, s), completedAt: prev?.completedAt ?? now } },
      };
    });
  }

  return (
    <div className="animate-fade">
      <nav className="mb-6 text-xs text-muted">
        <Link href="/labs" className="hover:text-text">Labs</Link>
        <span className="mx-2">/</span>
        <Link href={`/parcours/${found.track.id}/${found.module.id}`} className="hover:text-text">{found.module.title}</Link>
      </nav>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <LevelBadge level={lab.level} />
        <span className="text-xs text-muted">≈ {lab.minutes} min</span>
        {best !== undefined && <span className="text-xs text-success">Meilleur score : {best} %</span>}
      </div>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight">{lab.title}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">{lab.context}</p>

      {lab.artifact.content && (
        <section className="mt-8">
          {lab.artifact.title && <p className="mb-2 text-xs text-muted">{lab.artifact.title}</p>}
          <pre className="max-h-[28rem] overflow-auto rounded-lg bg-surface-2 p-4 font-mono text-xs leading-relaxed">{lab.artifact.content}</pre>
        </section>
      )}

      {lab.dataset && <QueryConsole dataset={lab.dataset} />}

      {/* Avancement, toujours visible dans les labs longs. */}
      <div className="sticky top-14 z-10 -mx-1 mt-10 bg-bg/90 px-1 py-3 backdrop-blur md:top-0">
        <div className="flex items-center justify-between text-xs text-muted">
          <span>
            {solved}/{lab.tasks.length} tâche{lab.tasks.length > 1 ? "s" : ""} résolue{lab.tasks.length > 1 ? "s" : ""}
          </span>
          {!done && solved > 0 && <span className="tabular-nums">score provisoire {score} %</span>}
        </div>
        <Bar value={(solved / lab.tasks.length) * 100} className="mt-2" />
      </div>

      <ol className="flex flex-col divide-y divide-border border-y border-border">
        {lab.tasks.map((t, i) => (
          <TaskItem
            key={`${lab.artifact.content}-${t.id}`}
            n={i + 1}
            seed={`${lab.id}:${round}`}
            dataset={lab.dataset}
            task={t}
            state={states[i]}
            onChange={(value) => patch(i, { value, status: states[i].status === "wrong" ? "idle" : states[i].status })}
            onCheck={() => check(i)}
            onHint={() => patch(i, { hints: Math.min(states[i].hints + 1, t.hints.length) })}
            onReveal={() => reveal(i)}
          />
        ))}
      </ol>

      {done && (
        <section className="animate-fade mt-10">
          <p className={`text-4xl font-semibold tabular-nums tracking-tight ${score >= 80 ? "text-success" : ""}`}>{score} %</p>
          <p className="mt-1 text-sm text-muted">
            1 point par tâche réussie du premier coup, ½ point après une erreur ou un indice, 0 si la solution a été affichée.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {lab.generated ? (
              <button onClick={newSeries} className={btn.primary}>Nouvelle série</button>
            ) : (
              <button
                onClick={() => {
                  setStates(lab.tasks.map(blank));
                  setSaved(false);
                  setRound((r) => r + 1);
                }}
                className={btn.primary}
              >
                Recommencer
              </button>
            )}
            <Link href={`/parcours/${found.track.id}/${found.module.id}?etape=2`} className={btn.secondary}>
              En parler avec le tuteur
            </Link>
            <Link href="/labs" className={btn.ghost}>Tous les labs</Link>
          </div>
        </section>
      )}
    </div>
  );
}

function TaskItem({
  n,
  seed,
  dataset,
  task,
  state,
  onChange,
  onCheck,
  onHint,
  onReveal,
}: {
  n: number;
  seed: string;
  dataset?: Dataset;
  task: LabTask;
  state: TaskState;
  onChange: (v: LabAnswer) => void;
  onCheck: () => void;
  onHint: () => void;
  onReveal: () => void;
}) {
  const locked = state.status === "right" || state.status === "revealed";
  const empty =
    task.type === "multi" ? (state.value as number[]).length === 0 : task.type === "choice" ? state.value === -1 : String(state.value).trim() === "";
  // Requête : dernier résultat (ou erreur) affiché sous la zone de saisie.
  const [ran, setRan] = useState<{ result?: QueryResult; error?: string } | null>(null);
  const execute = () => {
    if (!dataset) return;
    try {
      setRan({ result: runQuery(String(state.value), dataset) });
    } catch (err) {
      setRan({ error: err instanceof QueryError ? err.message : "Requête impossible à exécuter." });
    }
  };
  // Options affichées dans un ordre mélangé (sauf un simple Oui/Non) : la bonne réponse, rédigée en premier, ne l'est plus à l'écran.
  const count = task.options?.length ?? 0;
  const order = count > 2 ? seededOrder(`${seed}:${task.id}`, count) : Array.from({ length: count }, (_, i) => i);

  return (
    <li className="py-6">
      <p className="text-sm">
        <span className="mr-2 tabular-nums text-muted">{n}.</span>
        {task.prompt}
      </p>

      <div className="mt-3">
        {task.type === "query" ? (
          <div>
            <textarea
              value={String(state.value)}
              disabled={locked}
              rows={3}
              spellCheck={false}
              placeholder={task.placeholder ?? `index=${dataset?.index ?? "…"} …`}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={(e) => {
                // Ctrl+Entrée (ou Cmd+Entrée) exécute la requête.
                if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && !empty) {
                  e.preventDefault();
                  execute();
                }
              }}
              className="w-full rounded-md border border-border bg-bg px-3 py-2 font-mono text-sm outline-none focus:border-text disabled:opacity-70"
            />
            {!locked && (
              <button onClick={execute} disabled={empty} className={`${btn.ghost} mt-1 text-text`}>
                ▶ Exécuter <span className="text-xs text-muted">(Ctrl+Entrée)</span>
              </button>
            )}
            {ran?.error && <p className="mt-2 text-sm text-danger">{ran.error}</p>}
            {ran?.result && <ResultTable result={ran.result} />}
          </div>
        ) : task.type === "text" || task.type === "number" ? (
          <input
            value={String(state.value)}
            disabled={locked}
            inputMode={task.type === "number" ? "decimal" : "text"}
            placeholder={task.placeholder ?? (task.type === "number" ? "nombre" : "ta réponse")}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !empty && !locked) onCheck();
            }}
            className="w-full max-w-sm rounded-md border border-border bg-bg px-3 py-2 font-mono text-sm outline-none focus:border-text disabled:opacity-70"
          />
        ) : (
          <div className="flex flex-col gap-2">
            {order.map((j) => {
              const opt = task.options![j];
              const selected = task.type === "multi" ? (state.value as number[]).includes(j) : state.value === j;
              const correct = state.status === "revealed" && task.answers.map(Number).includes(j);
              return (
                <button
                  key={j}
                  disabled={locked}
                  onClick={() => {
                    if (task.type === "multi") {
                      const v = state.value as number[];
                      onChange(v.includes(j) ? v.filter((x) => x !== j) : [...v, j]);
                    } else onChange(j);
                  }}
                  className={`flex gap-3 rounded-md border px-3 py-2 text-left text-sm transition-colors disabled:cursor-default ${
                    correct ? "border-success text-success" : selected ? "border-text" : "border-border hover:border-muted"
                  }`}
                >
                  <span className="text-muted">{task.type === "multi" ? (selected ? "☑" : "☐") : selected ? "●" : "○"}</span>
                  {opt}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {!locked && (
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          <button
            onClick={() => {
              if (task.type === "query") execute();
              onCheck();
            }}
            disabled={empty}
            className={btn.secondary}
          >
            Vérifier
          </button>
          {state.hints < task.hints.length && (
            <button onClick={onHint} className="text-muted hover:text-text">
              Indice
            </button>
          )}
          {state.errors > 0 && (
            <button onClick={onReveal} className="text-muted hover:text-text">
              Voir la solution
            </button>
          )}
          {state.status === "wrong" && <span className="text-danger">Pas tout à fait, réessaie.</span>}
        </div>
      )}

      {state.hints > 0 && !locked && (
        <ul className="mt-3 flex flex-col gap-1 border-l-2 border-border pl-3 text-sm text-muted">
          {task.hints.slice(0, state.hints).map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
      )}

      {locked && (
        <div className="mt-3 border-l-2 border-border pl-3 text-sm">
          <p className={state.status === "right" ? "text-success" : "text-muted"}>
            {state.status === "right"
              ? "Exact."
              : task.type === "query"
                ? "Une solution possible :"
                : `Réponse : ${task.type === "text" || task.type === "number" ? task.answers[0] : task.answers.map((a) => task.options![Number(a)]).join(" · ")}`}
          </p>
          {task.type === "query" && (
            <pre className="mt-1.5 overflow-x-auto rounded-md bg-surface-2 px-3 py-2 font-mono text-xs text-text">{String(task.answers[0])}</pre>
          )}
          <p className="mt-1 leading-relaxed text-muted">{task.explanation}</p>
        </div>
      )}
    </li>
  );
}
