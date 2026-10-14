import { flagships } from "@/data/certifications";
import { exams, getExam } from "@/data/exams";
import { findModule } from "@/data/tracks";
import { moduleMastery } from "./learning";
import type { ExamDef, Module, Progress, Track } from "./types";

/** Nombre d'examens blancs récents pris en compte. */
const RECENT_ATTEMPTS = 3;
/** En dessous de ce nombre de questions vues dans un domaine, l'examen blanc ne compte pas encore. */
const MIN_EXAM_QUESTIONS = 3;

export interface DomainReadiness {
  name: string;
  weight: number;
  /** Maîtrise moyenne des modules du domaine (0 à 100). */
  coverage: number;
  /** Taux de réussite du domaine aux derniers examens blancs, ou null s'il n'y en a pas assez. */
  exam: number | null;
  score: number;
  /** Module le moins maîtrisé du domaine, à travailler en premier. */
  weakest?: { track: Track; module: Module; score: number };
}

export type ReadinessStatus = "pret" | "presque" | "en-route" | "debut";

export interface Readiness {
  def: ExamDef;
  overall: number;
  status: ReadinessStatus;
  domains: DomainReadiness[];
  attempts: number;
  /** Un examen blanc complet a déjà été réussi. */
  fullPassed: boolean;
}

/** Un module validé (quiz à 80 %) compte au moins 80, même si certaines notions n'ont pas encore été évaluées. */
function moduleScore(p: Progress, m: Module) {
  const mastery = moduleMastery(p, m) ?? 0;
  return p.modules[m.id]?.status === "valide" ? Math.max(mastery, 80) : mastery;
}

/**
 * Préparation à une certification : par domaine officiel, la maîtrise des modules liés,
 * et les derniers examens blancs à parts égales quand il y en a.
 */
export function certReadiness(p: Progress, def: ExamDef): Readiness {
  const all = p.exams[def.certId] ?? [];
  const recent = all.slice(-RECENT_ATTEMPTS);
  const domains = def.domains.map((d): DomainReadiness => {
    const mods = d.modules.map((id) => findModule(id)).filter((x): x is { track: Track; module: Module } => !!x);
    const scored = mods.map(({ track, module }) => ({ track, module, score: moduleScore(p, module) }));
    const coverage = scored.length ? Math.round(scored.reduce((s, x) => s + x.score, 0) / scored.length) : 0;
    let correct = 0;
    let total = 0;
    for (const a of recent) {
      const pd = a.perDomain.find((x) => x.name === d.name);
      if (pd) {
        correct += pd.correct;
        total += pd.total;
      }
    }
    const exam = total >= MIN_EXAM_QUESTIONS ? Math.round((correct / total) * 100) : null;
    const score = exam === null ? coverage : Math.round((coverage + exam) / 2);
    const weakest = scored.filter((x) => x.score < 80).sort((a, b) => a.score - b.score)[0];
    return { name: d.name, weight: d.weight, coverage, exam, score, weakest };
  });
  const weights = domains.reduce((s, d) => s + d.weight, 0) || 1;
  const overall = Math.round(domains.reduce((s, d) => s + d.score * d.weight, 0) / weights);
  const fullPassed = all.some((a) => a.format === "complet" && a.passed);
  const status: ReadinessStatus =
    overall >= def.passPercent && fullPassed ? "pret" : overall >= def.passPercent ? "presque" : overall >= def.passPercent - 25 ? "en-route" : "debut";
  return { def, overall, status, domains, attempts: all.length, fullPassed };
}

export const READINESS_LABEL: Record<ReadinessStatus, { label: string; advice: string; tone: string }> = {
  pret: { label: "Prêt", advice: "Ton niveau et tes examens blancs sont au rendez-vous : tu peux réserver l'examen.", tone: "var(--success)" },
  presque: { label: "Presque prêt", advice: "Ta maîtrise atteint le seuil : confirme-le avec un examen blanc complet réussi.", tone: "var(--accent)" },
  "en-route": { label: "En bonne voie", advice: "Renforce d'abord les domaines les plus faibles, puis passe un examen blanc.", tone: "var(--warning)" },
  debut: { label: "À construire", advice: "Commence par les modules indiqués pour chaque domaine.", tone: "var(--muted)" },
};

/**
 * Certification à suivre sur l'accueil : la première visée qui a un examen blanc,
 * sinon la cible du parcours choisi comme objectif, sinon Security+ (cible du socle).
 */
export function featuredExam(p: Progress): ExamDef | undefined {
  const goal = p.certGoals.map(getExam).find(Boolean);
  if (goal) return goal;
  const trackGoal = p.profile?.goal;
  const flag = trackGoal && trackGoal !== "explorer" ? flagships.find((f) => f.trackId === trackGoal) : undefined;
  return (flag && getExam(flag.certId)) || getExam("security-plus") || exams[0];
}
