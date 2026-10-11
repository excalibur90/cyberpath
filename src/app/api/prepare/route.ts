import { z } from "zod";
import { collectPreparations, createPreparation, estimateItems, missingItems } from "@/lib/ai/batch";
import { parseBody } from "@/lib/api";

const moduleIds = z.array(z.string().max(64)).min(1).max(40);

/** État des préparations en lot. Récupère au passage les résultats des lots terminés. */
export async function GET() {
  return Response.json({ batches: await collectPreparations() });
}

/**
 * dryRun : renvoie ce qui serait préparé et le coût estimé, sans rien envoyer.
 * Sinon : envoie le lot à l'API Batch.
 */
export async function POST(req: Request) {
  const body = await parseBody(req, z.object({ moduleIds, dryRun: z.boolean().optional() }));
  if ("error" in body) return body.error;
  try {
    if (body.data.dryRun) {
      const items = await missingItems(body.data.moduleIds);
      return Response.json({ count: items.length, estimate: await estimateItems(items) });
    }
    return Response.json({ batch: await createPreparation(body.data.moduleIds) });
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : String(err) }, { status: 400 });
  }
}
