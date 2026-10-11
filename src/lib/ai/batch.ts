import "server-only";
import type Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { findModule } from "@/data/tracks";
import { checkBudget, claude, describeError, track } from "@/lib/ai/provider";
import { bankPrompt, bankSystem, lessonPrompt, lessonSystem } from "@/lib/ai/prompts";
import { bankSchema, mergeBank } from "@/lib/bank";
import { suggestedLessonVariant } from "@/lib/learning";
import { PRESETS, estimateCost } from "@/lib/pricing";
import { getBank, getBatches, getLesson, getProgress, getSettings, saveBank, saveBatches, saveLesson } from "@/lib/store";
import type { PrepBatch } from "@/lib/types";

/**
 * Préparation à l'avance : les leçons et banques de plusieurs modules sont envoyées en une fois
 * à l'API Batch d'Anthropic, facturée moitié prix. Les résultats arrivent en général en moins d'une heure
 * et sont enregistrés comme s'ils avaient été générés à la demande.
 */
const BATCH_DISCOUNT = 0.5;

type Item = PrepBatch["items"][number];

/** Ce qui manque encore pour ces modules (leçon conseillée et banque de questions). */
export async function missingItems(moduleIds: string[]): Promise<Item[]> {
  const progress = await getProgress();
  const pending = new Set((await getBatches()).filter((b) => b.status === "en_cours").flatMap((b) => b.items.map((i) => i.customId)));
  const items: Item[] = [];
  for (const id of moduleIds) {
    const found = findModule(id);
    if (!found) continue;
    const variant = suggestedLessonVariant(progress, found.track, found.module);
    const lessonId = `lesson_${variant}_${id}`;
    if (!pending.has(lessonId) && !(await getLesson(id, variant))) items.push({ customId: lessonId, moduleId: id, kind: "lesson", variant });
    const bankId = `bank_${id}`;
    if (!pending.has(bankId) && !(await getBank(id))) items.push({ customId: bankId, moduleId: id, kind: "bank" });
  }
  return items;
}

export async function estimateItems(items: Item[]) {
  const { preset } = await getSettings();
  return items.reduce(
    (s, i) => s + estimateCost(preset, i.kind, i.kind === "lesson" && i.variant === "essentiel" ? "lessonShort" : undefined) * BATCH_DISCOUNT,
    0,
  );
}

export async function createPreparation(moduleIds: string[]): Promise<PrepBatch> {
  const settings = await getSettings();
  if (settings.provider !== "claude") throw new Error("La préparation en lot n'existe qu'avec Claude (l'IA locale est déjà gratuite).");
  const items = await missingItems(moduleIds);
  if (!items.length) throw new Error("Tout est déjà prêt pour ces modules.");
  const estimate = await estimateItems(items);
  await checkBudget(settings, estimate);

  const routes = PRESETS[settings.preset].tasks;
  const requests: Anthropic.Messages.BatchCreateParams.Request[] = items.map((item) => {
    const { track: t, module } = findModule(item.moduleId)!;
    if (item.kind === "lesson") {
      return {
        custom_id: item.customId,
        params: {
          model: routes.lesson.model,
          max_tokens: 32000,
          system: lessonSystem(),
          messages: [{ role: "user", content: lessonPrompt(t, module, item.variant!) }],
          output_config: { effort: routes.lesson.effort },
        },
      };
    }
    return {
      custom_id: item.customId,
      params: {
        model: routes.bank.model,
        max_tokens: 32000,
        system: bankSystem(),
        messages: [{ role: "user", content: bankPrompt(t, module, []) }],
        output_config: { effort: routes.bank.effort, format: zodOutputFormat(bankSchema(module)) },
      },
    };
  });

  let batchId: string;
  try {
    batchId = (await claude().messages.batches.create({ requests })).id;
  } catch (err) {
    throw new Error(describeError(err, settings));
  }
  const record: PrepBatch = { id: batchId, createdAt: new Date().toISOString(), status: "en_cours", estimate, items };
  await saveBatches([...(await getBatches()), record]);
  return record;
}

/** Vrai si cet élément (ex. `bank_fd-reseau`) attend encore dans un lot. */
export async function isPreparing(customId: string) {
  const batches = await collectPreparations();
  return batches.some((b) => b.status === "en_cours" && b.items.some((i) => i.customId === customId));
}

let collecting: Promise<PrepBatch[]> | null = null;

/** Vérifie les lots en cours et enregistre les résultats de ceux qui sont terminés. */
export function collectPreparations(): Promise<PrepBatch[]> {
  collecting ??= collect().finally(() => (collecting = null));
  return collecting;
}

async function collect(): Promise<PrepBatch[]> {
  const batches = await getBatches();
  const pending = batches.filter((b) => b.status === "en_cours");
  if (!pending.length) return batches;
  const settings = await getSettings();
  if (settings.provider !== "claude" || !(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN)) return batches;

  for (const record of pending) {
    try {
      const remote = await claude().messages.batches.retrieve(record.id);
      if (remote.processing_status !== "ended") continue;
      let cost = 0;
      for await (const r of await claude().messages.batches.results(record.id)) {
        const item = record.items.find((i) => i.customId === r.custom_id);
        if (!item) continue;
        if (r.result.type !== "succeeded") {
          item.result = "erreur";
          continue;
        }
        const message = r.result.message;
        cost += await track(item.kind, message.model, message.usage, BATCH_DISCOUNT);
        const text = message.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
        if (message.stop_reason !== "end_turn" || !text) {
          item.result = "erreur";
          continue;
        }
        try {
          await saveResult(item, text);
          item.result = "ok";
        } catch {
          item.result = "erreur";
        }
      }
      record.status = "termine";
      record.endedAt = new Date().toISOString();
      record.cost = cost;
    } catch {
      // Réseau ou API indisponible : on réessaiera à la prochaine vérification.
    }
  }
  await saveBatches(batches);
  return batches;
}

async function saveResult(item: Item, text: string) {
  const { module } = findModule(item.moduleId)!;
  if (item.kind === "lesson") {
    await saveLesson(module.id, item.variant!, text);
    return;
  }
  const parsed = bankSchema(module).safeParse(JSON.parse(text));
  if (!parsed.success) throw new Error("Banque illisible");
  // Si une banque a été générée entre-temps à la demande, on la garde telle quelle.
  if (await getBank(module.id)) return;
  await saveBank(mergeBank(module, null, parsed.data));
}
