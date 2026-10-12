import type { AITask, Effort, Preset, Provider } from "./types";

/** Prix en dollars par million de tokens (API Anthropic, octobre 2026). */
export const PRICES: Record<string, { in: number; out: number }> = {
  "claude-opus-5-5": { in: 4, out: 20 },
  "claude-sonnet-5-5": { in: 2, out: 10 },
  "claude-haiku-5-5": { in: 0.1, out: 0.5 },
  // Modèles de repli possibles si un filtre de sécurité refuse la requête.
  "claude-opus-5": { in: 5, out: 25 },
  "claude-opus-4-8": { in: 5, out: 25 },
  "claude-sonnet-5": { in: 2, out: 10 },
};

export const MODEL_LABEL: Record<string, string> = {
  "claude-opus-5-5": "Opus 5.5",
  "claude-sonnet-5-5": "Sonnet 5.5",
  "claude-haiku-5-5": "Haiku 5.5",
};

/**
 * L'IA ne sert que là où rien ne peut être écrit à l'avance : dialoguer, corriger une réponse rédigée,
 * conseiller selon ta situation, et produire des questions supplémentaires quand les questions fixes sont épuisées.
 * Les cours, quiz, cartes, labs, examens et la veille fonctionnent sans elle.
 */
export const TASK_LABEL: Record<AITask, string> = {
  tutor: "Tuteur",
  grade: "Correction des questions ouvertes",
  advisor: "Conseiller certifications",
  bank: "Questions supplémentaires",
};

export const TASK_FREQUENCY: Record<AITask, string> = {
  tutor: "par message",
  grade: "par réponse corrigée",
  advisor: "par message",
  bank: "par lot de 12 questions, à la demande",
};

interface Route {
  model: string;
  effort: Effort;
}

export const PRESETS: Record<Preset, { label: string; description: string; tasks: Record<AITask, Route> }> = {
  eco: {
    label: "Économique",
    description: "Haiku partout : quelques dixièmes de centime par message.",
    tasks: {
      tutor: { model: "claude-haiku-5-5", effort: "low" },
      grade: { model: "claude-haiku-5-5", effort: "low" },
      advisor: { model: "claude-haiku-5-5", effort: "medium" },
      bank: { model: "claude-haiku-5-5", effort: "medium" },
    },
  },
  equilibre: {
    label: "Équilibré (recommandé)",
    description: "Sonnet pour le tuteur et le conseiller, Haiku pour les corrections.",
    tasks: {
      tutor: { model: "claude-sonnet-5-5", effort: "low" },
      grade: { model: "claude-haiku-5-5", effort: "low" },
      advisor: { model: "claude-sonnet-5-5", effort: "medium" },
      bank: { model: "claude-sonnet-5-5", effort: "medium" },
    },
  },
  qualite: {
    label: "Qualité maximale",
    description: "Opus pour le tuteur : explications les plus fines, environ 2 fois plus cher.",
    tasks: {
      tutor: { model: "claude-opus-5-5", effort: "medium" },
      grade: { model: "claude-sonnet-5-5", effort: "low" },
      advisor: { model: "claude-opus-5-5", effort: "medium" },
      bank: { model: "claude-opus-5-5", effort: "medium" },
    },
  },
};

/** Volumes typiques observés par tâche (sortie = texte + réflexion du modèle), pour afficher une estimation avant l'appel. */
const TYPICAL: Record<AITask, { in: number; out: number }> = {
  tutor: { in: 3500, out: 900 },
  grade: { in: 900, out: 500 },
  advisor: { in: 6000, out: 1500 },
  bank: { in: 2200, out: 8000 },
};

export function costOf(model: string, u: { input: number; output: number; cacheRead: number; cacheWrite: number }) {
  const p = PRICES[model] ?? PRICES["claude-opus-5-5"];
  return (u.input * p.in + u.cacheWrite * p.in * 1.25 + u.cacheRead * p.in * 0.1 + u.output * p.out) / 1e6;
}

export function estimateCost(preset: Preset, task: AITask): number {
  const route = PRESETS[preset].tasks[task];
  const t = TYPICAL[task];
  return costOf(route.model, { input: t.in, output: t.out, cacheRead: 0, cacheWrite: 0 });
}

export function formatUsd(n: number) {
  if (n === 0) return "0 $";
  if (n < 0.01) return "< 0,01 $";
  return `${n.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $`;
}

/** Libellé court affiché sur les boutons qui déclenchent un appel payant. */
export function costHint(provider: Provider | undefined, preset: Preset | undefined, task: AITask) {
  if (provider === "ollama") return "gratuit, IA locale";
  if (!preset) return "";
  const cost = estimateCost(preset, task);
  return cost < 0.01 ? "moins de 0,01 $" : `≈ ${formatUsd(cost)}`;
}
