import { promises as fs } from "fs";
import path from "path";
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
  // Dossier de copie des sauvegardes : un chemin absolu vers un dossier existant (vérifié ci-dessous), ou vide.
  backupDir: z
    .string()
    .trim()
    .max(300)
    .refine((v) => v === "" || path.isAbsolute(v), { message: "Indique un chemin complet, par exemple C:\\Users\\toi\\OneDrive" }),
});

export async function GET() {
  return Response.json(await getSettings());
}

export async function PUT(req: Request) {
  const body = await parseBody(req, settingsSchema);
  if ("error" in body) return body.error;
  if (body.data.backupDir) {
    const isDir = await fs
      .stat(body.data.backupDir)
      .then((s) => s.isDirectory())
      .catch(() => false);
    if (!isDir) return Response.json({ error: "Le dossier de sauvegarde n'existe pas sur ce poste." }, { status: 400 });
  }
  await saveSettings(body.data);
  return Response.json({ ok: true });
}
