import { z } from "zod";
import { findModule } from "@/data/tracks";
import { generateObject } from "@/lib/ai/provider";
import { bankPrompt, bankSystem } from "@/lib/ai/prompts";
import { parseBody } from "@/lib/api";
import { getBank, saveBank } from "@/lib/store";
import type { Bank } from "@/lib/types";

// Une génération à la fois par module, même en cas de double clic.
const pending = new Map<string, Promise<Bank>>();

function schemaFor(concepts: string[]) {
  // La notion est contrainte à la liste du module : la maîtrise par notion reste cohérente.
  const concept = z.enum(concepts as [string, ...string[]]);
  // Pas de min/max dans le schéma : ces contraintes ne sont pas toutes prises en charge
  // par les sorties structurées. Les tailles sont vérifiées après coup.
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

export async function GET(req: Request) {
  const found = findModule(new URL(req.url).searchParams.get("moduleId") ?? "");
  if (!found) return Response.json({ error: "Module inconnu" }, { status: 404 });
  return Response.json({ bank: await getBank(found.module.id) });
}

/** Crée la banque du module, ou l'enrichit de nouvelles questions quand l'élève les a toutes vues. */
export async function POST(req: Request) {
  const body = await parseBody(req, z.object({ moduleId: z.string().max(64), extend: z.boolean().optional() }));
  if ("error" in body) return body.error;
  const found = findModule(body.data.moduleId);
  if (!found) return Response.json({ error: "Module inconnu" }, { status: 404 });
  const { track, module } = found;

  const run = async (): Promise<Bank> => {
    const existing = await getBank(module.id);
    if (existing && !body.data.extend) return existing;
    const generated = await generateObject({
      task: "bank",
      system: bankSystem(),
      prompt: bankPrompt(track, module, existing?.questions.map((q) => q.question.slice(0, 140)) ?? []),
      schema: schemaFor(module.concepts),
    });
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
    await saveBank(bank);
    return bank;
  };

  try {
    let job = pending.get(module.id);
    if (!job) {
      job = run().finally(() => pending.delete(module.id));
      pending.set(module.id, job);
    }
    return Response.json({ bank: await job });
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : String(err) }, { status: 502 });
  }
}
