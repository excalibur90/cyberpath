import type { Bank, ExamDef, ExamQuestion, StaticQuestion } from "./types";

/** Toutes les questions disponibles pour un examen : banque fixe + banques générées des modules concernés. */
export function examPool(def: ExamDef, statics: StaticQuestion[], banks: Bank[]): ExamQuestion[] {
  const modules = new Set(def.domains.flatMap((d) => d.modules));
  const pool: ExamQuestion[] = statics
    .filter((q) => modules.has(q.moduleId))
    .map((q) => ({ id: q.id, moduleId: q.moduleId, concept: q.concept, question: q.question, options: q.options, answerIndex: q.answer, explanation: q.explanation }));
  for (const b of banks) {
    if (!modules.has(b.moduleId)) continue;
    for (const q of b.questions) {
      pool.push({ id: q.id, moduleId: b.moduleId, concept: q.concept, question: q.question, options: q.options, answerIndex: q.answerIndex, explanation: q.explanation });
    }
  }
  return pool;
}

export interface PlacedQuestion extends ExamQuestion {
  domain: number;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Tire `count` questions en respectant le poids de chaque domaine, puis mélange questions et options.
 * À appeler dans un gestionnaire d'événement (tirage aléatoire).
 */
export function buildExam(def: ExamDef, pool: ExamQuestion[], count: number): PlacedQuestion[] {
  const used = new Set<string>();
  const totalWeight = def.domains.reduce((s, d) => s + d.weight, 0);
  const picked: PlacedQuestion[] = [];
  const target = def.domains.map((d) => Math.max(1, Math.round((count * d.weight) / totalWeight)));

  def.domains.forEach((d, i) => {
    const candidates = shuffle(pool.filter((q) => d.modules.includes(q.moduleId) && !used.has(q.id)));
    for (const q of candidates.slice(0, target[i])) {
      used.add(q.id);
      picked.push({ ...q, domain: i });
    }
  });
  // Si un domaine manque de questions, on complète avec le reste de la réserve.
  for (const q of shuffle(pool)) {
    if (picked.length >= count) break;
    if (used.has(q.id)) continue;
    used.add(q.id);
    picked.push({ ...q, domain: Math.max(0, def.domains.findIndex((d) => d.modules.includes(q.moduleId))) });
  }
  return shuffle(picked.slice(0, count)).map((q) => {
    const order = shuffle(q.options.map((_, i) => i));
    return { ...q, options: order.map((i) => q.options[i]), answerIndex: order.indexOf(q.answerIndex) };
  });
}

export function scoreExam(def: ExamDef, questions: PlacedQuestion[], answers: (number | undefined)[]) {
  const perDomain = def.domains.map((d) => ({ name: d.name, correct: 0, total: 0 }));
  let correct = 0;
  questions.forEach((q, i) => {
    perDomain[q.domain].total++;
    if (answers[i] === q.answerIndex) {
      correct++;
      perDomain[q.domain].correct++;
    }
  });
  const score = questions.length ? Math.round((correct / questions.length) * 100) : 0;
  return { correct, total: questions.length, score, passed: score >= def.passPercent, perDomain: perDomain.filter((d) => d.total > 0) };
}

/** Durée proportionnelle au format officiel, arrondie à la minute. */
export const examMinutes = (def: ExamDef, count: number) => Math.max(5, Math.round((def.officialMinutes / def.officialQuestions) * count));
