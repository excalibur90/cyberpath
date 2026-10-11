import { z } from "zod";
import { findModule } from "@/data/tracks";
import { generateObject } from "@/lib/ai/provider";
import { gradePrompt, gradeSystem } from "@/lib/ai/prompts";
import { parseBody } from "@/lib/api";

const requestSchema = z.object({
  moduleId: z.string().max(64),
  question: z.string().max(2000),
  expectedPoints: z.array(z.string().max(500)).max(10),
  answer: z.string().min(1).max(5000),
});

const gradeSchema = z.object({
  score: z.number(),
  feedback: z.string(),
  missing: z.array(z.string()),
});

export async function POST(req: Request) {
  const body = await parseBody(req, requestSchema);
  if ("error" in body) return body.error;
  const found = findModule(body.data.moduleId);
  if (!found) return Response.json({ error: "Module inconnu" }, { status: 404 });

  try {
    const grade = await generateObject({
      task: "grade",
      system: gradeSystem(),
      prompt: gradePrompt(found.module, body.data.question, body.data.expectedPoints, body.data.answer),
      schema: gradeSchema,
      maxTokens: 8000,
    });
    grade.score = Math.max(0, Math.min(100, Math.round(grade.score)));
    return Response.json(grade);
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : String(err) }, { status: 502 });
  }
}
