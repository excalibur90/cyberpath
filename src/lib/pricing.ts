import type { AITask, Effort, Preset, Provider, UsageTask } from "./types";

/** Prix en dollars par million de tokens (API Anthropic, octobre 2026) : entrée, sortie, lecture du cache de prompt. */
export const PRICES: Record<string, { in: number; out: number; cacheRead: number }> = {
  "claude-opus-5-5": { in: 4, out: 20, cacheRead: 0.2 },
  "claude-sonnet-5-5": { in: 2, out: 10, cacheRead: 0.2 },
  "claude-haiku-5-5": { in: 0.1, out: 0.5, cacheRead: 0.01 },
  // Modèles de repli possibles si un filtre de sécurité refuse la requête.
  "claude-opus-5": { in: 5, out: 25, cacheRead: 0.5 },
  "claude-opus-4-8": { in: 5, out: 25, cacheRead: 0.5 },
  "claude-sonnet-5": { in: 2, out: 10, cacheRead: 0.2 },
};

// Modèle absent de la liste : on compte au tarif le plus élevé, pour ne jamais sous-estimer la dépense.
const UNKNOWN_MODEL_PRICE = PRICES["claude-opus-5"];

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

export const USAGE_LABEL: Record<UsageTask, string> = { ...TASK_LABEL, test: "Tests de connexion" };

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

export interface TokenCounts {
  input: number;
  output: number;
  cacheRead: number;
  cacheWrite: number;
}

export function costOf(model: string, u: TokenCounts) {
  const p = PRICES[model] ?? UNKNOWN_MODEL_PRICE;
  // Écriture en cache avec la durée par défaut (5 minutes), la seule utilisée ici : 1,25 fois le prix d'entrée.
  return (u.input * p.in + u.cacheWrite * p.in * 1.25 + u.cacheRead * p.cacheRead + u.output * p.out) / 1e6;
}

/** Usage tel que renvoyé par l'API : celui d'une réponse, ou une entrée de `usage.iterations`. */
export interface ApiUsage {
  input_tokens: number | null;
  output_tokens: number | null;
  cache_read_input_tokens?: number | null;
  cache_creation_input_tokens?: number | null;
  model?: string | null;
  iterations?: ApiUsage[] | null;
}

const countsOf = (u: ApiUsage): TokenCounts => ({
  input: u.input_tokens ?? 0,
  output: u.output_tokens ?? 0,
  cacheRead: u.cache_read_input_tokens ?? 0,
  cacheWrite: u.cache_creation_input_tokens ?? 0,
});

/**
 * Tokens et coût réels d'un appel. Avec le repli côté serveur, `usage` ne couvre que la tentative
 * qui a produit la réponse : chaque tentative, y compris celle qu'un filtre a refusée en cours de route,
 * est détaillée dans `usage.iterations` et facturée au tarif de son propre modèle.
 */
export function callCost(usage: ApiUsage, models: { requested: string; served: string }): { tokens: TokenCounts; cost: number } {
  const parts = usage.iterations?.length
    ? usage.iterations.map((it) => ({ model: it.model ?? models.requested, tokens: countsOf(it) }))
    : [{ model: models.served, tokens: countsOf(usage) }];
  return {
    tokens: parts.reduce(
      (sum, { tokens: t }) => ({
        input: sum.input + t.input,
        output: sum.output + t.output,
        cacheRead: sum.cacheRead + t.cacheRead,
        cacheWrite: sum.cacheWrite + t.cacheWrite,
      }),
      { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
    ),
    cost: parts.reduce((sum, p) => sum + costOf(p.model, p.tokens), 0),
  };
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
