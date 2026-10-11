import { z } from "zod";
import { parseBody } from "@/lib/api";
import { getSettings, saveSettings } from "@/lib/store";

const settingsSchema = z.object({
  provider: z.enum(["claude", "ollama"]),
  preset: z.enum(["eco", "equilibre", "qualite"]),
  monthlyBudgetUsd: z.number().min(0).max(1000),
  // Ollama doit rester sur la machine locale : on n'envoie pas tes échanges à un serveur arbitraire.
  ollamaUrl: z.url().refine((u) => ["localhost", "127.0.0.1", "[::1]"].includes(new URL(u).hostname), {
    message: "L'URL d'Ollama doit pointer vers la machine locale",
  }),
  ollamaModel: z.string().min(1).max(100),
});

export async function GET() {
  return Response.json(await getSettings());
}

export async function PUT(req: Request) {
  const body = await parseBody(req, settingsSchema);
  if ("error" in body) return body.error;
  await saveSettings(body.data);
  return Response.json({ ok: true });
}
