import { z } from "zod";
import { findModule } from "@/data/tracks";
import { streamText } from "@/lib/ai/provider";
import { advisorSystem, tutorSystem } from "@/lib/ai/prompts";
import { chatMessagesSchema, parseBody, textStream } from "@/lib/api";
import { getProgress } from "@/lib/store";

const schema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("tutor"),
    moduleId: z.string().max(64),
    mode: z.enum(["explain", "socratic", "exercise", "simulation", "free"]),
    messages: chatMessagesSchema,
  }),
  z.object({ kind: z.literal("advisor"), messages: chatMessagesSchema }),
]);

export async function POST(req: Request) {
  const body = await parseBody(req, schema);
  if ("error" in body) return body.error;
  const progress = await getProgress();

  if (body.data.kind === "advisor") {
    return textStream(streamText({ task: "advisor", system: advisorSystem(progress), messages: body.data.messages, maxTokens: 8000 }));
  }
  const found = findModule(body.data.moduleId);
  if (!found) return Response.json({ error: "Module inconnu" }, { status: 404 });
  const system = tutorSystem(body.data.mode, found.track, found.module, progress);
  return textStream(streamText({ task: "tutor", system, messages: body.data.messages, maxTokens: 8000 }));
}
