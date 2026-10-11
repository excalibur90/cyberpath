import { z } from "zod";
import { findModule } from "@/data/tracks";
import { isPreparing } from "@/lib/ai/batch";
import { generateObject } from "@/lib/ai/provider";
import { bankPrompt, bankSystem } from "@/lib/ai/prompts";
import { parseBody } from "@/lib/api";
import { bankSchema, mergeBank } from "@/lib/bank";
import { getBank, saveBank } from "@/lib/store";
import type { Bank } from "@/lib/types";

// Une génération à la fois par module, même en cas de double clic.
const pending = new Map<string, Promise<Bank>>();

export async function GET(req: Request) {
  const found = findModule(new URL(req.url).searchParams.get("moduleId") ?? "");
  if (!found) return Response.json({ error: "Module inconnu" }, { status: 404 });
  const preparing = await isPreparing(`bank_${found.module.id}`);
  const bank = await getBank(found.module.id);
  return Response.json({ bank, preparing: !bank && preparing });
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
    return Response.json({ bank: await job });
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : String(err) }, { status: 502 });
  }
}
