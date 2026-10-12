import { z } from "zod";
import { mergedBank } from "@/data/staticBank";
import { findModule } from "@/data/tracks";
import { generateObject } from "@/lib/ai/provider";
import { bankPrompt, bankSystem } from "@/lib/ai/prompts";
import { parseBody } from "@/lib/api";
import { bankSchema, mergeBank } from "@/lib/bank";
import { getBank, saveBank } from "@/lib/store";
import type { Bank } from "@/lib/types";

// Une génération à la fois par module, même en cas de double clic.
const pending = new Map<string, Promise<Bank>>();

/** Banque du module : contenu fixe rédigé à la main, complété par d'éventuelles questions générées. */
export async function GET(req: Request) {
  const found = findModule(new URL(req.url).searchParams.get("moduleId") ?? "");
  if (!found) return Response.json({ error: "Module inconnu" }, { status: 404 });
  return Response.json({ bank: mergedBank(found.module.id, await getBank(found.module.id)) });
}

/** Ajoute des questions générées par l'IA, uniquement à la demande, quand les questions fixes sont épuisées. */
export async function POST(req: Request) {
  const body = await parseBody(req, z.object({ moduleId: z.string().max(64) }));
  if ("error" in body) return body.error;
  const found = findModule(body.data.moduleId);
  if (!found) return Response.json({ error: "Module inconnu" }, { status: 404 });
  const { track, module } = found;

  const run = async (): Promise<Bank> => {
    const existing = await getBank(module.id);
    const known = mergedBank(module.id, existing).questions.map((q) => q.question.slice(0, 140));
    const generated = await generateObject({
      task: "bank",
      system: bankSystem(),
      prompt: bankPrompt(track, module, known),
      schema: bankSchema(module),
    });
    const bank = mergeBank(module, existing, generated);
    await saveBank(bank);
    return bank;
  };

  try {
    let job = pending.get(module.id);
    if (!job) {
      job = run().finally(() => pending.delete(module.id));
      pending.set(module.id, job);
    }
    return Response.json({ bank: mergedBank(module.id, await job) });
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : String(err) }, { status: 502 });
  }
}
