import { z } from "zod";
import { parseBody } from "@/lib/api";
import { BACKUP_NAME, backupNow, backupStatus, restoreBackup } from "@/lib/store";

export async function GET() {
  return Response.json(await backupStatus());
}

const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("now") }),
  z.object({ action: z.literal("restore"), name: z.string().regex(BACKUP_NAME) }),
]);

/** Sauvegarde immédiate, ou restauration d'une sauvegarde locale (l'état actuel est mis de côté avant). */
export async function POST(req: Request) {
  const body = await parseBody(req, schema);
  if ("error" in body) return body.error;
  try {
    if (body.data.action === "now") await backupNow();
    else await restoreBackup(body.data.name);
    return Response.json(await backupStatus());
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : "Opération impossible" }, { status: 400 });
  }
}
