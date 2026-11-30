import { z } from "zod";
import { parseBody } from "@/lib/api";
import { ensureDailyBackup, getProgress, saveProgress } from "@/lib/store";

const id = z.string().max(80);
const level = z.enum(["debutant", "intermediaire", "avance"]);
const pct = z.number().min(0).max(100);

const moduleProgress = z.object({
  status: z.enum(["en_cours", "valide"]),
  attempts: z.number().int().min(0),
  bestScore: pct.optional(),
  lastScore: pct.optional(),
  validatedAt: z.string().max(40).optional(),
  validatedBy: z.enum(["quiz", "express"]).optional(),
  lastVisited: z.string().max(40).optional(),
  weakConcepts: z.array(z.string().max(200)).max(20).optional(),
  lessonRead: z.boolean().optional(),
  tutorTurns: z.number().int().min(0).optional(),
  practiceDone: z.boolean().optional(),
  explained: z.array(z.string().max(200)).max(30).optional(),
  seenQuestions: z.array(id).max(500).optional(),
});

const progressSchema = z.object({
  modules: z.record(id, moduleProgress),
  diagnostic: z
    .object({ date: z.string().max(40), scores: z.record(id, pct), levels: z.record(id, level).optional() })
    .optional(),
  certGoals: z.array(id).max(50),
  profile: z
    .object({
      firstName: z.string().max(40).optional(),
      goal: z.enum(["soc", "grc", "cloud", "appsec", "explorer"]),
      studyLevel: z.enum(["licence", "master", "reconversion", "pro"]).optional(),
      hoursPerWeek: z.number().min(1).max(60),
      certBudgetEur: z.number().min(0).max(100_000),
      startedAt: z.string().max(40),
    })
    .optional(),
  concepts: z.record(z.string().max(300), z.object({ mastery: pct, seen: z.number().int().min(0), last: z.string().max(40) })),
  cards: z.record(
    id,
    z.object({ box: z.number().int().min(0).max(10), due: z.string().max(40), reviews: z.number().int().min(0), lapses: z.number().int().min(0) }),
  ),
  xp: z.number().min(0),
  activity: z.record(z.string().max(10), z.number().min(0)),
  notes: z.record(id, z.string().max(20_000)),
  veille: z.object({ read: z.array(id).max(2000), saved: z.array(id).max(500), lastVisit: z.string().max(40).optional() }),
  exams: z.record(
    id,
    z
      .array(
        z.object({
          date: z.string().max(40),
          format: z.enum(["court", "complet"]),
          correct: z.number().int().min(0),
          total: z.number().int().min(0),
          score: pct,
          passed: z.boolean(),
          durationSec: z.number().min(0),
          perDomain: z.array(z.object({ name: z.string().max(200), correct: z.number().int().min(0), total: z.number().int().min(0) })).max(20),
        }),
      )
      .max(30),
  ),
  labs: z.record(id, z.object({ attempts: z.number().int().min(0), best: pct, completedAt: z.string().max(40).optional() })),
});

export async function GET() {
  // Première ouverture de la journée : une copie du jour est créée si elle n'existe pas encore.
  ensureDailyBackup().catch((err) => console.error("Sauvegarde du jour impossible :", err));
  return Response.json(await getProgress());
}

export async function PUT(req: Request) {
  const body = await parseBody(req, progressSchema);
  if ("error" in body) return body.error;
  await saveProgress(body.data);
  return Response.json({ ok: true });
}
