import { z } from "zod";
import { findModule } from "@/data/tracks";
import { ERROR_MARK, streamText } from "@/lib/ai/provider";
import { explainPrompt, veilleSystem } from "@/lib/ai/prompts";
import { parseBody, textStream } from "@/lib/api";
import { getVeilleFeed, getVeilleText, saveVeilleText } from "@/lib/store";
import { fetchArticleText } from "@/lib/veille";
import type { Module } from "@/lib/types";

const idSchema = z.string().regex(/^[a-f0-9]{16}$/);

export async function GET(req: Request) {
  const id = idSchema.safeParse(new URL(req.url).searchParams.get("id"));
  if (!id.success) return Response.json({ error: "Identifiant invalide" }, { status: 400 });
  return Response.json({ markdown: await getVeilleText("explain", id.data) });
}

export async function POST(req: Request) {
  const body = await parseBody(req, z.object({ id: idSchema }));
  if ("error" in body) return body.error;
  // On ne prend jamais l'URL du client : l'article est retrouvé dans le cache de veille.
  const item = (await getVeilleFeed())?.items.find((i) => i.id === body.data.id);
  if (!item) return Response.json({ error: "Article introuvable, rafraîchis la veille." }, { status: 404 });

  const cached = await getVeilleText("explain", item.id);
  if (cached) return new Response(cached, { headers: { "Content-Type": "text/plain; charset=utf-8" } });

  const article = await fetchArticleText(item);
  const modules = item.modules.map((m) => findModule(m)?.module).filter(Boolean) as Module[];
  const gen = streamText({
    task: "veille",
    system: veilleSystem(),
    messages: [{ role: "user", content: explainPrompt(item, article, modules) }],
    maxTokens: 6000,
  });
  return textStream(gen, async (full) => {
    if (!full.includes(ERROR_MARK)) await saveVeilleText("explain", item.id, full);
  });
}
