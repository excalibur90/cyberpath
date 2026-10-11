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

export const TASK_LABEL: Record<AITask, string> = {
  lesson: "Leçons",
  bank: "Banques de quiz et de cartes",
  tutor: "Tuteur",
  advisor: "Conseiller certifications",
  grade: "Correction des questions ouvertes",
  veille: "Explications de veille",
  digest: "Brief de veille",
};

interface Route {
  model: string;
  effort: Effort;
}

/**
 * Chaque tâche utilise le modèle le moins cher qui la fait bien.
 * Le contenu généré une seule fois et réutilisé (leçons, banques) mérite un meilleur modèle ;
 * les tâches simples et fréquentes (correction, résumés) passent par Haiku, 40 fois moins cher qu'Opus.
 */
export const PRESETS: Record<Preset, { label: string; description: string; tasks: Record<AITask, Route> }> = {
  eco: {
    label: "Économique",
    description: "Le moins cher possible. Qualité correcte, explications parfois moins fines.",
    tasks: {
      lesson: { model: "claude-sonnet-5-5", effort: "low" },
      bank: { model: "claude-haiku-5-5", effort: "medium" },
      tutor: { model: "claude-haiku-5-5", effort: "low" },
      advisor: { model: "claude-haiku-5-5", effort: "medium" },
      grade: { model: "claude-haiku-5-5", effort: "low" },
      veille: { model: "claude-haiku-5-5", effort: "low" },
      digest: { model: "claude-haiku-5-5", effort: "low" },
    },
  },
  equilibre: {
    label: "Équilibré (recommandé)",
    description: "Opus pour les leçons (générées une seule fois), Sonnet pour le tuteur et les quiz, Haiku pour le reste.",
    tasks: {
      lesson: { model: "claude-opus-5-5", effort: "medium" },
      bank: { model: "claude-sonnet-5-5", effort: "medium" },
      tutor: { model: "claude-sonnet-5-5", effort: "low" },
      advisor: { model: "claude-sonnet-5-5", effort: "medium" },
      grade: { model: "claude-haiku-5-5", effort: "low" },
      veille: { model: "claude-haiku-5-5", effort: "low" },
      digest: { model: "claude-haiku-5-5", effort: "medium" },
    },
  },
  qualite: {
    label: "Qualité maximale",
    description: "Opus presque partout. Environ 3 fois plus cher que le mode équilibré.",
    tasks: {
      lesson: { model: "claude-opus-5-5", effort: "high" },
      bank: { model: "claude-opus-5-5", effort: "medium" },
      tutor: { model: "claude-opus-5-5", effort: "medium" },
      advisor: { model: "claude-opus-5-5", effort: "medium" },
      grade: { model: "claude-sonnet-5-5", effort: "low" },
      veille: { model: "claude-haiku-5-5", effort: "medium" },
      digest: { model: "claude-sonnet-5-5", effort: "low" },
    },
  },
};

/** Volumes typiques observés par tâche (sortie = texte + réflexion du modèle), pour afficher une estimation avant l'appel. */
const TYPICAL: Record<AITask | "lessonShort", { in: number; out: number }> = {
  lesson: { in: 1800, out: 7500 },
  lessonShort: { in: 1800, out: 3000 },
  bank: { in: 2200, out: 8000 },
  tutor: { in: 3500, out: 900 },
  advisor: { in: 6000, out: 1500 },
  grade: { in: 900, out: 500 },
  veille: { in: 5000, out: 900 },
  digest: { in: 5000, out: 1400 },
};

export function costOf(model: string, u: { input: number; output: number; cacheRead: number; cacheWrite: number }) {
  const p = PRICES[model] ?? PRICES["claude-opus-5-5"];
  return (u.input * p.in + u.cacheWrite * p.in * 1.25 + u.cacheRead * p.in * 0.1 + u.output * p.out) / 1e6;
}

export function estimateCost(preset: Preset, task: AITask, variant?: "lessonShort"): number {
  const route = PRESETS[preset].tasks[task];
  const t = TYPICAL[variant ?? task];
  return costOf(route.model, { input: t.in, output: t.out, cacheRead: 0, cacheWrite: 0 });
}

export function formatUsd(n: number) {
  if (n === 0) return "0 $";
  if (n < 0.01) return "< 0,01 $";
  return `${n.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $`;
}

/** Libellé court affiché sur les boutons qui déclenchent un appel payant. */
export function costHint(provider: Provider | undefined, preset: Preset | undefined, task: AITask, variant?: "lessonShort") {
  if (provider === "ollama") return "gratuit, IA locale";
  if (!preset) return "";
  const cost = estimateCost(preset, task, variant);
  return cost < 0.01 ? "moins de 0,01 $" : `≈ ${formatUsd(cost)}`;
}
