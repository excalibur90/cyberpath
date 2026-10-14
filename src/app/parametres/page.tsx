"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BackupPanel } from "@/components/BackupPanel";
import { useProgress } from "@/components/ProgressProvider";
import { PageHeader, btn } from "@/components/ui";
import { MODEL_LABEL, PRESETS, TASK_FREQUENCY, TASK_LABEL, USAGE_LABEL, estimateCost, formatUsd } from "@/lib/pricing";
import type { AITask, Preset, Progress, Settings, UsageSummary, UsageTask } from "@/lib/types";
import { PageSkeleton } from "@/components/Skeleton";

const field = "mt-1.5 w-full rounded-md border border-border bg-bg px-3 py-2 text-sm text-text outline-none focus:border-text";
const TASKS: AITask[] = ["tutor", "grade", "advisor", "bank"];

interface Status {
  ok: boolean;
  message: string;
  models?: string[];
}

export default function SettingsPage() {
  const { settings: saved, saveSettings, progress, update, notify } = useProgress();
  const [draft, setDraft] = useState<Settings | null>(null);
  const [status, setStatus] = useState<Status | null>(null);
  const [usage, setUsage] = useState<UsageSummary | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const settings = draft ?? saved;

  const loadUsage = useCallback(() => {
    fetch("/api/usage")
      .then((r) => r.json())
      .then(setUsage)
      .catch(() => {});
  }, []);

  const loadStatus = useCallback(() => {
    fetch("/api/ai/status")
      .then((r) => r.json())
      .then(setStatus)
      .catch(() => setStatus({ ok: false, message: "Impossible de vérifier le fournisseur." }));
    loadUsage();
  }, [loadUsage]);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  if (!settings) return <PageSkeleton />;
  const set = (patch: Partial<Settings>) => setDraft({ ...settings, ...patch });
  const dirty = draft !== null && JSON.stringify(draft) !== JSON.stringify(saved);

  async function save() {
    if (!draft) return;
    const ok = await saveSettings(draft);
    notify(ok ? "Paramètres enregistrés" : "Erreur : paramètres invalides", ok ? "info" : "error");
    if (ok) {
      setDraft(null);
      setStatus(null);
      loadStatus();
    }
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cyberpath-progression-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function importData(file: File) {
    try {
      const data = JSON.parse(await file.text()) as Progress;
      // Validation côté serveur : un fichier invalide est refusé sans rien écraser.
      const res = await fetch("/api/progress", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...progress, ...data }) });
      if (!res.ok) throw new Error();
      notify("Progression importée, rechargement…", "info");
      setTimeout(() => location.reload(), 800);
    } catch {
      notify("Fichier invalide : rien n'a été modifié.", "error");
    }
  }

  const budgetUsed = usage ? usage.total / Math.max(usage.budget, 0.01) : 0;

  return (
    <div className="animate-fade flex flex-col gap-12">
      <PageHeader title="Paramètres" subtitle="L'IA qui alimente CyberPath, ce qu'elle te coûte, et tes données." />

      <section className="border-t border-border pt-8">
        <p className="text-sm font-medium">Fournisseur d&apos;IA</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {(
            [
              { id: "claude", title: "Claude (API Anthropic)", text: "Meilleure qualité. Payé à l'usage, avec un budget mensuel que tu fixes." },
              { id: "ollama", title: "IA locale (Ollama)", text: "Gratuit et hors ligne, mais moins précis. Demande une machine assez puissante." },
            ] as const
          ).map((p) => (
            <button
              key={p.id}
              onClick={() => set({ provider: p.id })}
              className={`rounded-lg border p-4 text-left ${settings.provider === p.id ? "border-text" : "border-border hover:border-muted"}`}
            >
              <span className="font-medium">{p.title}</span>
              <span className="mt-1 block text-sm text-muted">{p.text}</span>
            </button>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
          <span className="flex items-center gap-2">
            <span className={`size-1.5 shrink-0 rounded-full ${status ? (status.ok ? "bg-success" : "bg-warning") : "bg-border"}`} />
            {status ? status.message : "Vérification…"}
          </span>
          <button
            onClick={() => {
              setStatus(null);
              fetch("/api/ai/status", { method: "POST" })
                .then((r) => r.json())
                .then(setStatus)
                .catch(() => setStatus({ ok: false, message: "Le test n'a pas pu être lancé." }))
                // Le test réel est facturé (quelques millièmes de centime) : la dépense affichée est mise à jour.
                .finally(loadUsage);
            }}
            disabled={!status}
            className="text-text underline decoration-border underline-offset-4 hover:decoration-text disabled:opacity-40"
          >
            Tester la connexion
          </button>
        </div>
      </section>

      {settings.provider === "claude" ? (
        <>
          <section className="border-t border-border pt-8">
            <p className="text-sm font-medium">Profil de coût</p>
            <p className="mt-1 text-sm text-muted">
              Chaque usage de l&apos;IA prend le modèle qui lui suffit : Haiku, 40 fois moins cher qu&apos;Opus, pour les corrections ; Sonnet pour dialoguer.
            </p>
            <div className="mt-4 grid gap-3 md:grid-cols-3">
              {(Object.keys(PRESETS) as Preset[]).map((id) => (
                <button
                  key={id}
                  onClick={() => set({ preset: id })}
                  className={`rounded-lg border p-4 text-left ${settings.preset === id ? "border-text" : "border-border hover:border-muted"}`}
                >
                  <span className="font-medium">{PRESETS[id].label}</span>
                  <span className="mt-1 block text-xs text-muted">{PRESETS[id].description}</span>
                </button>
              ))}
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted">
                    <th className="py-2 pr-3 font-normal">Tâche</th>
                    <th className="py-2 pr-3 font-normal">Modèle</th>
                    <th className="py-2 pr-3 font-normal">Coût estimé</th>
                    <th className="py-2 font-normal">Fréquence</th>
                  </tr>
                </thead>
                <tbody>
                  {TASKS.map((t) => (
                    <tr key={t} className="border-b border-border">
                      <td className="py-2 pr-3">{TASK_LABEL[t]}</td>
                      <td className="py-2 pr-3">{MODEL_LABEL[PRESETS[settings.preset].tasks[t].model]}</td>
                      <td className="py-2 pr-3 tabular-nums">{formatUsd(estimateCost(settings.preset, t))}</td>
                      <td className="py-2 text-muted">
                        {TASK_FREQUENCY[t]}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-muted">
              Les cours, quiz, cartes de révision, labs, examens blancs et la veille sont écrits à l&apos;avance ou automatisés : ils ne coûtent rien.
              L&apos;IA ne sert qu&apos;à ce qui ne peut pas être préparé, et uniquement quand tu le demandes.
            </p>
          </section>

          <section className="border-t border-border pt-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-medium">Dépenses de ce mois</p>
              <label className="flex items-center gap-2 text-sm">
                Budget mensuel
                <input
                  type="number"
                  min={0}
                  max={1000}
                  step={1}
                  value={settings.monthlyBudgetUsd}
                  onChange={(e) => set({ monthlyBudgetUsd: Math.max(0, Number(e.target.value)) })}
                  className="w-16 border-b border-border bg-bg py-0.5 text-right tabular-nums outline-none focus:border-text"
                />
                $
              </label>
            </div>
            {usage ? (
              <>
                <p className="mt-4 text-3xl font-semibold tabular-nums tracking-tight">
                  {formatUsd(usage.total)} <span className="text-base font-normal text-muted">sur {formatUsd(usage.budget)}</span>
                </p>
                <div className="mt-3 h-1 overflow-hidden rounded-full bg-surface-2">
                  <div
                    className={`h-full rounded-full ${budgetUsed > 0.9 ? "bg-danger" : budgetUsed > 0.7 ? "bg-warning" : "bg-accent"}`}
                    style={{ width: `${Math.min(100, budgetUsed * 100)}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-muted">
                  {usage.calls} appel(s) ce mois. Au-delà du budget, les appels sont bloqués (tu peux passer sur Ollama).
                  {usage.cacheReadTokens > 0 && ` Cache de prompt : ${usage.cacheReadTokens.toLocaleString("fr-FR")} tokens relus à 5 ou 10 % du prix normal.`}
                </p>
                {Object.keys(usage.byTask).length > 0 && (
                  <ul className="mt-4 flex flex-col gap-1 text-sm">
                    {(Object.entries(usage.byTask) as [UsageTask, { cost: number; calls: number }][]).map(([t, v]) => (
                      <li key={t} className="flex justify-between gap-3">
                        <span>{USAGE_LABEL[t]}</span>
                        <span className="tabular-nums text-muted">
                          {formatUsd(v.cost)} · {v.calls} appel(s)
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            ) : (
              <p className="mt-3 text-sm text-muted">Chargement…</p>
            )}
          </section>

          <section className="border-t border-border pt-8">
            <p className="text-sm font-medium">Clé API</p>
            <p className="mt-1 text-sm text-muted">
              Pour ta sécurité, la clé n&apos;est jamais saisie ni stockée dans l&apos;application. Crée-la sur la console Anthropic (fixe aussi une
              limite de dépense là-bas), puis ajoute-la dans le fichier <code className="font-mono">.env.local</code> à la racine du projet et
              redémarre :
            </p>
            <pre className="mt-3 overflow-x-auto rounded-md bg-surface-2 px-3 py-2 font-mono text-xs">ANTHROPIC_API_KEY=sk-ant-...</pre>
          </section>
        </>
      ) : (
        <section className="border-t border-border pt-8">
          <p className="text-sm font-medium">Ollama</p>
          <label className="mt-3 block text-sm">
            Adresse d&apos;Ollama (machine locale uniquement)
            <input value={settings.ollamaUrl} onChange={(e) => set({ ollamaUrl: e.target.value })} className={field} />
          </label>
          <label className="mt-3 block text-sm">
            Modèle
            <input value={settings.ollamaModel} onChange={(e) => set({ ollamaModel: e.target.value })} list="ollama-models" className={field} />
            <datalist id="ollama-models">
              {status?.models?.map((m) => (
                <option key={m} value={m} />
              ))}
            </datalist>
          </label>
          <ol className="mt-4 list-decimal pl-5 text-sm leading-relaxed text-muted">
            <li>Installe Ollama depuis ollama.com.</li>
            <li>
              Télécharge un modèle : <code className="font-mono">ollama pull {settings.ollamaModel || "qwen3:8b"}</code> (environ 5 Go, 16 Go de RAM conseillés).
            </li>
            <li>Les modèles locaux sont moins fiables : vérifie davantage leurs explications.</li>
          </ol>
        </section>
      )}

      {dirty && (
        <div className="sticky bottom-4 z-10 flex items-center justify-between gap-3 rounded-lg border border-border bg-bg p-3 shadow-md">
          <span className="text-sm">Modifications non enregistrées</span>
          <div className="flex gap-2">
            <button onClick={() => setDraft(null)} className={btn.ghost}>Annuler</button>
            <button onClick={save} className={btn.primary}>Enregistrer</button>
          </div>
        </div>
      )}

      <BackupPanel />

      <section className="border-t border-border pt-8">
        <p className="text-sm font-medium">Mes données</p>
        <p className="mt-1 text-sm text-muted">
          Tout reste sur ton poste (dossier <code className="font-mono">data/</code>). L&apos;export sert surtout à transférer ta progression sur un
          autre ordinateur ; les sauvegardes automatiques ci-dessus la protègent au quotidien.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button onClick={exportData} className={btn.secondary}>Exporter ma progression</button>
          <button onClick={() => fileInput.current?.click()} className={btn.secondary}>Importer une sauvegarde</button>
          <input
            ref={fileInput}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) importData(f);
              e.target.value = "";
            }}
          />
          <button
            onClick={() => {
              if (!confirm("Effacer toute ta progression (XP, modules, révisions, notes) ? Une copie de sécurité est faite avant, restaurable dans « Sauvegardes automatiques ».")) return;
              update(() => ({
                modules: {},
                certGoals: [],
                concepts: {},
                cards: {},
                xp: 0,
                activity: {},
                notes: {},
                veille: { read: [], saved: [] },
                exams: {},
                labs: {},
              }));
              notify("Progression réinitialisée", "info");
            }}
            className={`${btn.ghost} text-danger`}
          >
            Réinitialiser
          </button>
        </div>
      </section>
    </div>
  );
}
