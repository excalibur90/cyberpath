import "server-only";
import { z } from "zod";
import type { Bank, Module } from "./types";

/** Schéma de la banque d'un module. La notion est contrainte à la liste du module pour garder une maîtrise par notion cohérente. */
export function bankSchema(module: Module) {
  const concept = z.enum(module.concepts as [string, ...string[]]);
  // Pas de min/max dans le schéma : ces contraintes ne sont pas toutes prises en charge
  // par les sorties structurées. Les tailles sont vérifiées dans mergeBank.
  return z.object({
    questions: z.array(
      z.object({
        level: z.number().int(),
        concept,
        question: z.string(),
        options: z.array(z.string()),
        answerIndex: z.number().int(),
        explanation: z.string(),
      }),
    ),
    open: z.array(z.object({ question: z.string(), expectedPoints: z.array(z.string()) })),
    cards: z.array(z.object({ concept, front: z.string(), back: z.string() })),
  });
}

export type GeneratedBank = z.infer<ReturnType<typeof bankSchema>>;

/** Ajoute le contenu généré à la banque existante (ou en crée une), en numérotant les éléments. */
export function mergeBank(module: Module, existing: Bank | null, generated: GeneratedBank): Bank {
  const base: Bank = existing ?? { moduleId: module.id, generatedAt: new Date().toISOString(), questions: [], open: [], cards: [] };
  const qStart = base.questions.length;
  const oStart = base.open.length;
  const cStart = base.cards.length;
  const bank: Bank = {
    ...base,
    generatedAt: new Date().toISOString(),
    questions: [
      ...base.questions,
      ...generated.questions
        .filter((q) => q.options.length === 4 && q.answerIndex >= 0 && q.answerIndex < 4)
        .map((q, i) => ({ ...q, level: Math.min(3, Math.max(1, q.level)), id: `${module.id}-q${qStart + i + 1}` })),
    ],
    open: [
      ...base.open,
      ...generated.open.filter((o) => o.expectedPoints.length > 0).map((o, i) => ({ ...o, id: `${module.id}-o${oStart + i + 1}` })),
    ],
    cards: [...base.cards, ...generated.cards.map((c, i) => ({ ...c, id: `${module.id}-c${cStart + i + 1}` }))],
  };
  if (bank.questions.length - qStart < 6) throw new Error("La banque générée est incomplète. Réessaie.");
  return bank;
}
