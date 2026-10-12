"use client";

import Link from "next/link";
import { useProgress } from "@/components/ProgressProvider";
import { btn } from "@/components/ui";
import { getExam } from "@/data/exams";

/** Bouton vers l'examen blanc d'une certification, avec le meilleur score obtenu. */
export function ExamLink({ certId }: { certId: string }) {
  const { progress } = useProgress();
  if (!getExam(certId)) return null;
  const attempts = progress.exams[certId] ?? [];
  const best = attempts.length ? Math.max(...attempts.map((a) => a.score)) : null;
  return (
    <Link href={`/certifications/${certId}/examen`} className={btn.secondary}>
      Examen blanc
      {best !== null && <span className="text-xs text-muted">meilleur : {best} %</span>}
    </Link>
  );
}
