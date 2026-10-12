import { getExam } from "@/data/exams";
import { staticQuestions } from "@/data/questions";
import { examPool } from "@/lib/exam";
import { listBanks } from "@/lib/store";

/** Réserve de questions d'un examen blanc : banque fixe + banques déjà générées (aucun appel à l'IA). */
export async function GET(req: Request) {
  const def = getExam(new URL(req.url).searchParams.get("certId") ?? "");
  if (!def) return Response.json({ error: "Examen inconnu" }, { status: 404 });
  return Response.json({ pool: examPool(def, staticQuestions, await listBanks()) });
}
