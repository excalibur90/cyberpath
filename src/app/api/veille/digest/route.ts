import { ERROR_MARK, streamText } from "@/lib/ai/provider";
import { digestPrompt, veilleSystem } from "@/lib/ai/prompts";
import { rejectCrossOrigin, textStream } from "@/lib/api";
import { getProgress, getVeilleText, saveVeilleText } from "@/lib/store";
import { getFeed, isoWeek } from "@/lib/veille";
import type { VeilleCategory } from "@/lib/types";

const PRIORITY: Record<VeilleCategory, number> = { alerte: 0, vuln: 1, reglementaire: 2, recherche: 3, actu: 4 };

async function key() {
  const goal = (await getProgress()).profile?.goal ?? "explorer";
  return `${isoWeek()}-${goal}`;
}

export async function GET() {
  return Response.json({ markdown: await getVeilleText("digest", await key()), week: isoWeek() });
}

/** Un seul brief par semaine et par objectif : il est mis en cache. */
export async function POST(req: Request) {
  const denied = rejectCrossOrigin(req);
  if (denied) return denied;
  const k = await key();
  const cached = await getVeilleText("digest", k);
  if (cached) return new Response(cached, { headers: { "Content-Type": "text/plain; charset=utf-8" } });

  const feed = await getFeed();
  const weekAgo = Date.now() - 7 * 86_400_000;
  const recent = feed.items
    .filter((i) => Date.parse(i.date) >= weekAgo && i.source !== "certfr-avis")
    .sort((a, b) => PRIORITY[a.category] - PRIORITY[b.category] || b.date.localeCompare(a.date))
    .slice(0, 30);
  if (!recent.length) return Response.json({ error: "Pas encore d'articles cette semaine : rafraîchis la veille." }, { status: 404 });
  const kevCount = feed.kev.filter((v) => Date.parse(v.dateAdded) >= weekAgo).length;
  const goal = (await getProgress()).profile?.goal;

  const gen = streamText({
    task: "digest",
    system: veilleSystem(),
    messages: [{ role: "user", content: digestPrompt(recent, kevCount, goal) }],
    maxTokens: 8000,
  });
  return textStream(gen, async (full) => {
    if (!full.includes(ERROR_MARK)) await saveVeilleText("digest", k, full);
  });
}
