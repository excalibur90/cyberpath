import "server-only";
import { z } from "zod";

/**
 * Refuse les requêtes envoyées par un autre site (CSRF vers localhost) :
 * sans cela, n'importe quelle page ouverte dans ton navigateur pourrait
 * consommer tes crédits d'API ou modifier ta progression.
 */
export function rejectCrossOrigin(req: Request): Response | null {
  const origin = req.headers.get("origin");
  if (!origin) return null;
  // Hôtes acceptés : celui de la requête, celui transmis par un proxy local (Tailscale Serve),
  // et ceux déclarés dans ALLOWED_ORIGINS. Une page d'un autre site ne peut forger aucun de ces en-têtes.
  const allowed = new Set(
    [req.headers.get("host"), req.headers.get("x-forwarded-host"), ...(process.env.ALLOWED_ORIGINS ?? "").split(",").map((o) => o.trim().replace(/^https?:\/\//, ""))]
      .filter(Boolean),
  );
  try {
    if (allowed.has(new URL(origin).host)) return null;
  } catch {
    // origine illisible : refusée ci-dessous
  }
  return Response.json({ error: "Origine non autorisée" }, { status: 403 });
}

export async function parseBody<T extends z.ZodType>(
  req: Request,
  schema: T,
): Promise<{ data: z.infer<T> } | { error: Response }> {
  const denied = rejectCrossOrigin(req);
  if (denied) return { error: denied };
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return { error: Response.json({ error: "JSON invalide" }, { status: 400 }) };
  }
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return { error: Response.json({ error: "Requête invalide", details: z.treeifyError(parsed.error) }, { status: 400 }) };
  }
  return { data: parsed.data };
}

/** Transforme un générateur de texte en réponse HTTP streamée. */
export function textStream(gen: AsyncGenerator<string>, onDone?: (full: string) => Promise<void>): Response {
  const encoder = new TextEncoder();
  let full = "";
  const body = new ReadableStream<Uint8Array>({
    async pull(controller) {
      const { value, done } = await gen.next();
      if (done) {
        if (onDone) await onDone(full);
        controller.close();
        return;
      }
      full += value;
      controller.enqueue(encoder.encode(value));
    },
    async cancel() {
      await gen.return(undefined);
    },
  });
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}

export const chatMessagesSchema = z
  .array(
    z.object({
      role: z.enum(["user", "assistant"]),
      content: z.string().min(1).max(20000),
    }),
  )
  .min(1)
  .max(60);
