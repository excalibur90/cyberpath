import { z } from "zod";
import { findModule } from "@/data/tracks";
import { isPreparing } from "@/lib/ai/batch";
import { ERROR_MARK, streamText } from "@/lib/ai/provider";
import { lessonPrompt, lessonSystem } from "@/lib/ai/prompts";
import { parseBody, textStream } from "@/lib/api";
import { getLesson, saveLesson } from "@/lib/store";

const variant = z.enum(["essentiel", "complet"]);

export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const found = findModule(params.get("moduleId") ?? "");
  const v = variant.safeParse(params.get("variant"));
  if (!found || !v.success) return Response.json({ error: "Requête invalide" }, { status: 400 });
  // Récupère d'abord une éventuelle préparation en lot terminée.
  const preparing = await isPreparing(`lesson_${v.data}_${found.module.id}`);
  const [current, other] = await Promise.all([
    getLesson(found.module.id, v.data),
    getLesson(found.module.id, v.data === "complet" ? "essentiel" : "complet"),
  ]);
  return Response.json({ markdown: current, otherAvailable: other !== null, preparing: !current && preparing });
}

export async function POST(req: Request) {
  const body = await parseBody(req, z.object({ moduleId: z.string().max(64), variant }));
  if ("error" in body) return body.error;
  const found = findModule(body.data.moduleId);
  if (!found) return Response.json({ error: "Module inconnu" }, { status: 404 });

  const gen = streamText({
    task: "lesson",
    system: lessonSystem(),
    messages: [{ role: "user", content: lessonPrompt(found.track, found.module, body.data.variant) }],
    maxTokens: 32000,
  });
  // La leçon est mise en cache sur disque pour ne pas la régénérer (et la repayer) à chaque visite.
  return textStream(gen, async (full) => {
    if (!full.includes(ERROR_MARK)) await saveLesson(found.module.id, body.data.variant, full);
  });
}
