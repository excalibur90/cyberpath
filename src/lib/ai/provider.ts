import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { PRESETS, callCost, formatUsd, type ApiUsage } from "@/lib/pricing";
import { getSettings, getUsage, recordUsage } from "@/lib/store";
import type { AITask, ChatMessage, Settings, UsageSummary, UsageTask } from "@/lib/types";

export class AIError extends Error {}

// Haiku n'a pas de repli côté serveur ; pour les autres modèles, l'API rejoue une requête
// refusée par un filtre de sécurité sur le modèle de repli recommandé pour la catégorie du refus.
function fallbackParams(model: string) {
  if (model.startsWith("claude-haiku")) return {};
  return { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const };
}

// Les conversations (tuteur, conseiller) renvoient tout l'historique à chaque message :
// le cache de prompt facture ce préfixe déjà vu à 10 % du prix.
const CACHED_TASKS: AITask[] = ["tutor", "advisor"];

let client: Anthropic | null = null;
export function claude() {
  if (!process.env.ANTHROPIC_API_KEY && !process.env.ANTHROPIC_AUTH_TOKEN) {
    throw new AIError(
      "Aucune clé API Claude trouvée. Ajoute ANTHROPIC_API_KEY dans le fichier .env.local puis redémarre l'application, ou choisis l'IA locale dans les paramètres.",
    );
  }
  client ??= new Anthropic();
  return client;
}

// ───────────── Budget et suivi des dépenses ─────────────

// Mois civil à l'heure du poste (et non en UTC) : le budget repart à zéro le 1er à minuit.
const monthOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

export async function usageSummary(): Promise<UsageSummary> {
  const settings = await getSettings();
  const month = monthOf(new Date());
  const entries = (await getUsage()).filter((e) => monthOf(new Date(e.at)) === month);
  const byTask: UsageSummary["byTask"] = {};
  for (const e of entries) {
    const t = (byTask[e.task] ??= { cost: 0, calls: 0 });
    t.cost += e.cost;
    t.calls++;
  }
  return {
    month,
    total: entries.reduce((s, e) => s + e.cost, 0),
    budget: settings.monthlyBudgetUsd,
    calls: entries.length,
    byTask,
    cacheReadTokens: entries.reduce((s, e) => s + e.cacheRead, 0),
  };
}

/** Refuse l'appel si le budget du mois est atteint (ou serait dépassé par une dépense prévue). */
export async function checkBudget(settings: Settings, upcoming = 0) {
  const { total } = await usageSummary();
  if (total + upcoming >= settings.monthlyBudgetUsd) {
    throw new AIError(
      `Budget mensuel atteint (${formatUsd(total)} sur ${formatUsd(settings.monthlyBudgetUsd)}). Augmente-le dans les paramètres, ou passe sur l'IA locale gratuite.`,
    );
  }
}

/**
 * Enregistre la dépense d'un appel : `requested` est le modèle demandé, `served` celui qui a répondu
 * (différent si un filtre de sécurité a déclenché le repli). Voir callCost.
 */
export async function track(task: UsageTask, models: { requested: string; served: string }, usage: ApiUsage, estimated = false) {
  const { tokens, cost } = callCost(usage, models);
  await recordUsage({ at: new Date().toISOString(), task, model: models.served, ...tokens, cost, ...(estimated ? { estimated } : {}) });
  return cost;
}

export function describeError(err: unknown, settings: Settings): string {
  if (err instanceof AIError) return err.message;
  if (err instanceof Anthropic.AuthenticationError) return "Clé API Claude invalide. Vérifie ANTHROPIC_API_KEY dans .env.local.";
  if (err instanceof Anthropic.RateLimitError) return "Limite de requêtes Claude atteinte. Réessaie dans une minute.";
  if (err instanceof Anthropic.BadRequestError) return `Requête refusée par l'API Claude : ${err.message}`;
  if (err instanceof Anthropic.APIError) return `Erreur de l'API Claude (${err.status ?? "réseau"}) : ${err.message}`;
  if (settings.provider === "ollama") {
    return `Impossible de joindre Ollama sur ${settings.ollamaUrl}. Vérifie qu'Ollama est lancé et que le modèle « ${settings.ollamaModel} » est installé (ollama pull ${settings.ollamaModel}).`;
  }
  return err instanceof Error ? err.message : String(err);
}

export const ERROR_MARK = "> ❌";
const REFUSAL_NOTE =
  "\n\n> ⚠️ Le modèle a interrompu sa réponse (filtre de sécurité). Reformule sous un angle défensif ou pédagogique, par exemple « comment détecter… » ou « comment se protéger de… ».";
const TRUNCATED_NOTE = "\n\n> ℹ️ Réponse tronquée (longueur maximale atteinte). Demande la suite si besoin.";

// ───────────── Génération de texte en streaming ─────────────

export async function* streamText(opts: {
  task: AITask;
  system: string;
  messages: ChatMessage[];
  maxTokens: number;
}): AsyncGenerator<string> {
  const settings = await getSettings();
  try {
    if (settings.provider === "ollama") {
      yield* streamOllama(settings, opts.system, opts.messages);
      return;
    }
    await checkBudget(settings);
    const route = PRESETS[settings.preset].tasks[opts.task];
    const stream = claude().beta.messages.stream({
      model: route.model,
      max_tokens: opts.maxTokens,
      system: opts.system,
      messages: opts.messages,
      output_config: { effort: route.effort },
      ...(CACHED_TASKS.includes(opts.task) ? { cache_control: { type: "ephemeral" as const } } : {}),
      ...fallbackParams(route.model),
    });
    let received = 0;
    let settled = false;
    try {
      for await (const event of stream) {
        if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
          received += event.delta.text.length;
          yield event.delta.text;
        }
      }
      const final = await stream.finalMessage();
      settled = true;
      await track(opts.task, { requested: route.model, served: final.model }, final.usage);
      if (final.stop_reason === "refusal") yield REFUSAL_NOTE;
      else if (final.stop_reason === "max_tokens") yield TRUNCATED_NOTE;
    } catch (err) {
      settled = true;
      throw err;
    } finally {
      // Page quittée pendant la réponse : le flux est coupé avant la fin, mais ce qui a déjà été généré
      // est facturé. L'entrée est connue dès le début du flux ; la sortie est estimée d'après le texte reçu
      // (environ 3 caractères par token en français ; la réflexion du modèle, invisible, n'y est pas).
      const partial = stream.currentMessage;
      if (!settled && partial) {
        const output = Math.max(partial.usage.output_tokens, Math.ceil(received / 3));
        await track(opts.task, { requested: route.model, served: partial.model }, { ...partial.usage, output_tokens: output }, true);
      }
    }
  } catch (err) {
    yield `\n\n${ERROR_MARK} ${describeError(err, settings)}`;
  }
}

async function* streamOllama(settings: Settings, system: string, messages: ChatMessage[]) {
  const res = await fetch(`${settings.ollamaUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: settings.ollamaModel, stream: true, messages: [{ role: "system", content: system }, ...messages] }),
  });
  if (!res.ok || !res.body) throw new AIError(`Ollama a répondu ${res.status} : ${await res.text()}`);

  // Ollama renvoie un objet JSON par ligne (NDJSON).
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += value;
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.trim()) continue;
      const chunk = JSON.parse(line) as { message?: { content?: string }; error?: string };
      if (chunk.error) throw new AIError(`Ollama : ${chunk.error}`);
      if (chunk.message?.content) yield chunk.message.content;
    }
  }
}

// ───────────── Génération structurée ─────────────

export async function generateObject<T extends z.ZodType>(opts: {
  task: AITask;
  system: string;
  prompt: string;
  schema: T;
  maxTokens?: number;
}): Promise<z.infer<T>> {
  const settings = await getSettings();
  try {
    if (settings.provider === "ollama") {
      const res = await fetch(`${settings.ollamaUrl}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: settings.ollamaModel,
          stream: false,
          format: z.toJSONSchema(opts.schema),
          messages: [
            { role: "system", content: opts.system },
            { role: "user", content: opts.prompt },
          ],
        }),
      });
      if (!res.ok) throw new AIError(`Ollama a répondu ${res.status} : ${await res.text()}`);
      const data = (await res.json()) as { message: { content: string } };
      const parsed = opts.schema.safeParse(JSON.parse(data.message.content));
      if (!parsed.success) throw new AIError("Le modèle local a produit une réponse mal formée. Réessaie ou choisis un modèle plus grand.");
      return parsed.data;
    }

    await checkBudget(settings);
    const route = PRESETS[settings.preset].tasks[opts.task];
    // En streaming : les grosses générations (banques de questions) dépassent sinon les délais HTTP.
    const stream = claude().beta.messages.stream({
      model: route.model,
      max_tokens: opts.maxTokens ?? 32000,
      system: opts.system,
      messages: [{ role: "user", content: opts.prompt }],
      output_config: { effort: route.effort, format: betaZodOutputFormat(opts.schema) },
      ...fallbackParams(route.model),
    });
    const final = await stream.finalMessage();
    await track(opts.task, { requested: route.model, served: final.model }, final.usage);
    if (final.stop_reason === "refusal") throw new AIError("Le modèle a refusé de générer ce contenu (filtre de sécurité). Réessaie.");
    if (final.stop_reason === "max_tokens") throw new AIError("La réponse du modèle a été tronquée. Réessaie.");
    const text = final.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
    const parsed = opts.schema.safeParse(JSON.parse(text));
    if (!parsed.success) throw new AIError("La réponse du modèle n'a pas pu être lue. Réessaie.");
    return parsed.data;
  } catch (err) {
    throw new AIError(describeError(err, settings));
  }
}

/** Vérifie que le fournisseur configuré est utilisable. */
export async function checkProvider(settings: Settings): Promise<{ ok: boolean; message: string; models?: string[] }> {
  if (settings.provider === "claude") {
    const hasKey = Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
    return hasKey
      ? { ok: true, message: "Clé API Claude détectée dans l'environnement." }
      : { ok: false, message: "Aucune clé trouvée. Ajoute ANTHROPIC_API_KEY=... dans .env.local puis redémarre l'application." };
  }
  try {
    const res = await fetch(`${settings.ollamaUrl}/api/tags`, { signal: AbortSignal.timeout(3000) });
    const data = (await res.json()) as { models: { name: string }[] };
    const models = data.models.map((m) => m.name);
    const installed = models.includes(settings.ollamaModel);
    return {
      ok: installed,
      models,
      message: installed
        ? `Ollama est joignable et le modèle « ${settings.ollamaModel} » est installé.`
        : `Ollama est joignable, mais « ${settings.ollamaModel} » n'est pas installé. Lance : ollama pull ${settings.ollamaModel}`,
    };
  } catch {
    return { ok: false, message: `Ollama n'est pas joignable sur ${settings.ollamaUrl}. Installe-le depuis ollama.com puis lance-le.` };
  }
}
