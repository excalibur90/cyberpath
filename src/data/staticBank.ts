import type { Bank } from "@/lib/types";
import { staticCards, staticOpen } from "./extras";
import { questionsForModules } from "./questions";

/** Banque fixe d'un module (questions, questions ouvertes, cartes), sans aucun appel à l'IA. */
export function staticBank(moduleId: string): Bank {
  return {
    moduleId,
    generatedAt: "",
    questions: questionsForModules([moduleId]).map((q) => ({
      id: q.id,
      level: q.level,
      concept: q.concept,
      question: q.question,
      options: q.options,
      answerIndex: q.answer,
      explanation: q.explanation,
    })),
    open: (staticOpen[moduleId] ?? []).map((o, i) => ({ ...o, id: `s-${moduleId}-o${i + 1}` })),
    cards: (staticCards[moduleId] ?? []).map((c, i) => ({ ...c, id: `s-${moduleId}-c${i + 1}` })),
  };
}

/** Banque fixe complétée par les questions supplémentaires générées par l'IA, s'il y en a. */
export function mergedBank(moduleId: string, generated: Bank | null): Bank {
  const base = staticBank(moduleId);
  if (!generated) return base;
  return {
    moduleId,
    generatedAt: generated.generatedAt,
    questions: [...base.questions, ...generated.questions],
    open: [...base.open, ...generated.open],
    cards: [...base.cards, ...generated.cards],
  };
}
