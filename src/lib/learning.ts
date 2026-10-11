/**
 * Moteur pédagogique : maîtrise par notion, répétition espacée, sélection adaptative
 * des questions, test de positionnement adaptatif et plan d'étude.
 * Tout est calculé localement : aucune de ces fonctions n'appelle l'IA.
 */
import { allModules, tracks } from "@/data/tracks";
import {
  LEVEL_RANK,
  type Bank,
  type BankQuestion,
  type CardState,
  type ConceptMastery,
  type Level,
  type Module,
  type Progress,
  type Track,
} from "./types";

// ───────────── Dates ─────────────

export const DAY = 86_400_000;

export function dayKey(t: number) {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Jours consécutifs d'activité, en comptant aujourd'hui ou, à défaut, hier. */
export function streak(activity: Record<string, number>, now: number) {
  let t = activity[dayKey(now)] ? now : now - DAY;
  let n = 0;
  while (activity[dayKey(t)]) {
    n++;
    t -= DAY;
  }
  return n;
}

// ───────────── XP et rangs ─────────────

export const XP = {
  lessonRead: 15,
  tutorMessage: 2,
  practice: 30,
  correct: 10,
  wrong: 2,
  moduleValidated: 100,
  expressPassed: 150,
  cardReview: 2,
  articleRead: 3,
  diagnostic: 50,
} as const;

export const DAILY_GOAL = 60;

export const RANKS = [
  { min: 0, label: "Recrue" },
  { min: 150, label: "Stagiaire" },
  { min: 500, label: "Analyste junior" },
  { min: 1200, label: "Analyste" },
  { min: 2500, label: "Analyste senior" },
  { min: 4500, label: "Expert cyber" },
  { min: 8000, label: "Référent cyber" },
];

export function rankFor(xp: number) {
  let i = 0;
  while (i + 1 < RANKS.length && xp >= RANKS[i + 1].min) i++;
  const next = RANKS[i + 1];
  return {
    label: RANKS[i].label,
    index: i,
    next: next?.label,
    progress: next ? (xp - RANKS[i].min) / (next.min - RANKS[i].min) : 1,
    toNext: next ? next.min - xp : 0,
  };
}

export function addXp(p: Progress, amount: number, now: number): Progress {
  const k = dayKey(now);
  return { ...p, xp: p.xp + amount, activity: { ...p.activity, [k]: (p.activity[k] ?? 0) + amount } };
}

// ───────────── Maîtrise par notion ─────────────

export const conceptKey = (moduleId: string, concept: string) => `${moduleId}::${concept}`;

/** Mise à jour façon « moyenne mobile » : une bonne réponse rapproche de 100, une erreur fait chuter nettement. */
export function updateMastery(prev: ConceptMastery | undefined, correct: boolean, now: number, weight = 1): ConceptMastery {
  const m = prev?.mastery ?? 40;
  const next = correct ? m + (100 - m) * 0.4 * weight : m - m * 0.45 * weight;
  return { mastery: Math.round(Math.max(0, Math.min(100, next))), seen: (prev?.seen ?? 0) + 1, last: new Date(now).toISOString() };
}

export function moduleMastery(p: Progress, m: Module) {
  const values = m.concepts.map((c) => p.concepts[conceptKey(m.id, c)]).filter(Boolean) as ConceptMastery[];
  if (!values.length) return null;
  // Les notions jamais évaluées comptent pour 0 dans la moyenne : on ne surestime pas.
  return Math.round(values.reduce((s, v) => s + v.mastery, 0) / m.concepts.length);
}

export function masteryTone(v: number | undefined) {
  if (v === undefined) return "unknown";
  if (v >= 75) return "strong";
  if (v >= 50) return "medium";
  return "weak";
}

// ───────────── Répétition espacée (Leitner) ─────────────

/** Intervalles en jours par boîte. */
const INTERVALS = [0, 1, 3, 7, 16, 35, 90];

export type Rating = 0 | 1 | 2 | 3; // à revoir, difficile, bien, facile

export function reviewCard(prev: CardState | undefined, rating: Rating, now: number): CardState {
  const box = prev?.box ?? 0;
  let nextBox = box;
  let delay: number;
  if (rating === 0) {
    nextBox = 0;
    delay = 10 * 60_000; // revue dans 10 minutes
  } else if (rating === 1) {
    nextBox = Math.max(1, box);
    delay = Math.max(1, INTERVALS[nextBox] / 2) * DAY;
  } else {
    nextBox = Math.min(INTERVALS.length - 1, box + rating - 1);
    delay = Math.max(1, INTERVALS[nextBox]) * DAY;
  }
  return {
    box: nextBox,
    due: new Date(now + delay).toISOString(),
    reviews: (prev?.reviews ?? 0) + 1,
    lapses: (prev?.lapses ?? 0) + (rating === 0 ? 1 : 0),
  };
}

export const newCardState = (now: number): CardState => ({ box: 0, due: new Date(now).toISOString(), reviews: 0, lapses: 0 });

export function dueCardIds(p: Progress, now: number) {
  return Object.entries(p.cards)
    .filter(([, s]) => Date.parse(s.due) <= now)
    .sort((a, b) => a[1].box - b[1].box || a[1].due.localeCompare(b[1].due))
    .map(([id]) => id);
}

// ───────────── Niveau et recommandations ─────────────

export function trackLevel(p: Progress, trackId: string): Level | undefined {
  return p.diagnostic?.levels?.[trackId];
}

export type Recommendation = "express" | "start" | "later" | "done";

/**
 * Évite de perdre du temps : un module en dessous de ton niveau se valide par test express,
 * un module à ton niveau est ton point de départ, un module au-dessus vient ensuite.
 */
export function recommendFor(p: Progress, track: Track, m: Module): Recommendation {
  if (p.modules[m.id]?.status === "valide") return "done";
  const lvl = trackLevel(p, track.id);
  if (!lvl) return "start";
  const diff = LEVEL_RANK[m.level] - LEVEL_RANK[lvl];
  if (diff < 0) return "express";
  if (diff === 0) return "start";
  return "later";
}

export function suggestedLessonVariant(p: Progress, track: Track, m: Module): "essentiel" | "complet" {
  const lvl = trackLevel(p, track.id);
  const mastery = moduleMastery(p, m);
  if ((lvl && LEVEL_RANK[lvl] >= LEVEL_RANK[m.level]) || (mastery !== null && mastery >= 60)) return "essentiel";
  return "complet";
}

// ───────────── Sélection adaptative des questions ─────────────

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Choisit les questions d'un quiz : priorité aux notions faibles, aux questions jamais vues,
 * et à une difficulté proche du niveau de l'apprenant. Le test express ne garde que les questions difficiles.
 * À appeler dans un gestionnaire d'événement (tirage aléatoire).
 */
export function pickQuestions(bank: Bank, p: Progress, track: Track, m: Module, mode: "quiz" | "express"): BankQuestion[] {
  const seen = new Set(p.modules[m.id]?.seenQuestions ?? []);
  const lvl = trackLevel(p, track.id);
  const mastery = moduleMastery(p, m) ?? 0;
  const target = mode === "express" ? 3 : Math.min(3, 1 + (lvl ? LEVEL_RANK[lvl] : 0) + (mastery >= 70 ? 1 : 0));
  const count = mode === "express" ? 8 : 6;
  const pool = mode === "express" ? bank.questions.filter((q) => q.level >= 2) : bank.questions;

  const scored = shuffle(pool).map((q) => {
    const cm = p.concepts[conceptKey(m.id, q.concept)]?.mastery;
    let score = Math.random();
    if (cm === undefined || cm < 60) score += 3;
    if (!seen.has(q.id)) score += 2;
    score -= Math.abs(q.level - target) * 1.2;
    return { q, score };
  });
  scored.sort((a, b) => b.score - a.score);

  // Pas plus de deux questions sur la même notion.
  const perConcept: Record<string, number> = {};
  const picked: BankQuestion[] = [];
  for (const { q } of scored) {
    if ((perConcept[q.concept] ?? 0) >= 2) continue;
    perConcept[q.concept] = (perConcept[q.concept] ?? 0) + 1;
    picked.push(q);
    if (picked.length === count) break;
  }
  for (const { q } of scored) {
    if (picked.length >= count) break;
    if (!picked.includes(q)) picked.push(q);
  }
  return picked.map((q) => shuffleQuestion(q));
}

function shuffleQuestion(q: BankQuestion): BankQuestion {
  const order = shuffle(q.options.map((_, i) => i));
  return { ...q, options: order.map((i) => q.options[i]), answerIndex: order.indexOf(q.answerIndex) };
}

export function bankExhausted(bank: Bank, p: Progress, moduleId: string) {
  const seen = new Set(p.modules[moduleId]?.seenQuestions ?? []);
  return bank.questions.filter((q) => !seen.has(q.id)).length < 3;
}

// ───────────── Test de positionnement adaptatif ─────────────

/** θ va de 0 (débutant) à 2 (avancé). On commence au milieu et on ajuste à chaque réponse, avec des pas décroissants. */
export const DIAG_PER_TRACK = 5;
const STEPS = [0.6, 0.45, 0.35, 0.25, 0.2];

export function nextTheta(theta: number, correct: boolean, answeredCount: number) {
  const step = STEPS[Math.min(answeredCount, STEPS.length - 1)];
  return Math.max(0, Math.min(2, theta + (correct ? step : -step)));
}

export function levelFromTheta(theta: number): Level {
  if (theta < 0.7) return "debutant";
  if (theta < 1.4) return "intermediaire";
  return "avance";
}

export function pickDiagnosticQuestion<Q extends { id: string; level: Level }>(pool: Q[], asked: Set<string>, theta: number): Q | undefined {
  const target = Math.round(theta);
  return pool
    .filter((q) => !asked.has(q.id))
    .sort((a, b) => Math.abs(LEVEL_RANK[a.level] - target) - Math.abs(LEVEL_RANK[b.level] - target))[0];
}

// ───────────── Plan d'étude ─────────────

export interface PlanItem {
  track: Track;
  module: Module;
  hours: number;
  mode: "express" | "full";
  startWeek: number;
  endWeek: number;
}

export interface Plan {
  items: PlanItem[];
  weeks: number;
  totalHours: number;
  milestones: { week: number; trackId: string; label: string; certIds: string[] }[];
}

/**
 * Plan recalculé à chaque visite à partir de la progression réelle : il s'adapte si tu avances plus vite ou plus lentement.
 * Ordre : Fondamentaux, puis le parcours visé, puis les autres.
 */
export function buildPlan(p: Progress): Plan {
  const hoursPerWeek = Math.max(1, p.profile?.hoursPerWeek ?? 5);
  const goal = p.profile?.goal ?? "explorer";
  const order = ["fondamentaux", ...(goal === "explorer" ? ["soc", "grc", "cloud"] : [goal, ...["soc", "grc", "cloud"].filter((t) => t !== goal)])];

  const items: PlanItem[] = [];
  const milestones: Plan["milestones"] = [];
  let cum = 0;
  for (const tid of order) {
    const track = tracks.find((t) => t.id === tid)!;
    let touched = false;
    for (const m of track.modules) {
      const rec = recommendFor(p, track, m);
      if (rec === "done") continue;
      const hours = rec === "express" ? 1 : m.hours;
      const startWeek = Math.floor(cum / hoursPerWeek);
      cum += hours;
      items.push({ track, module: m, hours, mode: rec === "express" ? "express" : "full", startWeek, endWeek: Math.floor((cum - 0.001) / hoursPerWeek) });
      touched = true;
    }
    const step = track.certPath[0];
    if (step && (touched || track.modules.every((m) => p.modules[m.id]?.status === "valide"))) {
      milestones.push({ week: Math.floor(cum / hoursPerWeek), trackId: track.id, label: `Fin du parcours ${track.title}`, certIds: step.certIds });
    }
  }
  return { items, weeks: Math.ceil(cum / hoursPerWeek), totalHours: cum, milestones };
}

export function trackCompletion(p: Progress, track: Track) {
  const done = track.modules.filter((m) => p.modules[m.id]?.status === "valide").length;
  return { done, total: track.modules.length, ratio: done / track.modules.length };
}

export function countValidated(p: Progress) {
  return allModules.filter(({ module }) => p.modules[module.id]?.status === "valide").length;
}
