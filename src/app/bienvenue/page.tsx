"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useProgress } from "@/components/ProgressProvider";
import { btn } from "@/components/ui";
import { certifications, flagships } from "@/data/certifications";
import { getTrack } from "@/data/tracks";
import { STUDY_LEVEL_LABEL, type Goal, type Profile, type StudyLevel } from "@/lib/types";

const GOALS: { id: Goal; title: string; text: string }[] = [
  { id: "soc", title: "Analyste SOC", text: "Détecter, investiguer et répondre aux incidents. Très recherché en France." },
  { id: "grc", title: "Consultant GRC", text: "ISO 27001, EBIOS RM, NIS2, audit : piloter la sécurité et la conformité." },
  { id: "cloud", title: "Sécurité du cloud", text: "Sécuriser AWS, Azure et Kubernetes." },
  { id: "appsec", title: "Sécurité applicative", text: "Développement sécurisé, DevSecOps, API : construire des logiciels sûrs." },
  { id: "explorer", title: "Je ne sais pas encore", text: "Explorer les spécialités avant de choisir." },
];

const STUDY_LEVELS: { id: StudyLevel; text: string }[] = [
  { id: "licence", text: "Tu découvres la cybersécurité : les leçons partent de la base." },
  { id: "master", text: "Tu as les bases : le test de positionnement te fera sauter ce que tu maîtrises." },
  { id: "reconversion", text: "Tu viens d'un autre domaine : commence par les Fondamentaux, à ton rythme." },
  { id: "pro", text: "Développeur, administrateur ou technicien : vise directement ta spécialité." },
];

const HOURS = [3, 5, 8, 12, 20];
const BUDGETS = [
  { value: 0, label: "Rien pour l'instant" },
  { value: 300, label: "Jusqu'à 300 €" },
  { value: 800, label: "Jusqu'à 800 €" },
  { value: 3000, label: "Plus, ou financé" },
];

const option = (selected: boolean) =>
  `w-full rounded-md border px-4 py-3 text-left text-sm transition-colors ${selected ? "border-text" : "border-border hover:border-muted"}`;

export default function WelcomePage() {
  const router = useRouter();
  const { progress, update, notify } = useProgress();
  const [step, setStep] = useState(0);
  const [firstName, setFirstName] = useState(progress.profile?.firstName ?? "");
  const [goal, setGoal] = useState<Goal | null>(progress.profile?.goal ?? null);
  const [studyLevel, setStudyLevel] = useState<StudyLevel | undefined>(progress.profile?.studyLevel);
  const [hours, setHours] = useState(progress.profile?.hoursPerWeek ?? 5);
  const [budget, setBudget] = useState(progress.profile?.certBudgetEur ?? 300);

  function finish(next: string) {
    if (!goal) return;
    const profile: Profile = {
      firstName: firstName.trim() || undefined,
      goal,
      studyLevel,
      hoursPerWeek: hours,
      certBudgetEur: budget,
      startedAt: progress.profile?.startedAt ?? new Date().toISOString(),
    };
    // Première certification conseillée : la cible du parcours visé si elle tient dans le budget,
    // sinon la mieux reconnue à l'international de la première étape du parcours.
    const trackId = goal === "explorer" ? "fondamentaux" : goal;
    const inBudget = (c: (typeof certifications)[number]) => c.priceUsd * 0.92 <= Math.max(budget, 1) || c.priceUsd === 0;
    const target = certifications.find((c) => c.id === flagships.find((f) => f.trackId === trackId)?.certId);
    const first =
      target && inBudget(target)
        ? target
        : getTrack(trackId)!
            .certPath[0].certIds.map((id) => certifications.find((c) => c.id === id)!)
            .filter(inBudget)
            .sort((a, b) => b.recognitionIntl + b.demand - (a.recognitionIntl + a.demand))[0];
    update((p) => ({
      ...p,
      profile,
      certGoals: first && !p.certGoals.includes(first.id) ? [...p.certGoals, first.id] : p.certGoals,
    }));
    if (first) notify(`Objectif ajouté : ${first.name}`, "info");
    router.push(next);
  }

  const steps = [
    {
      title: "Quel métier vises-tu ?",
      text: "Les Fondamentaux sont toujours inclus. Ton choix fixe l'ordre de ton plan.",
      body: (
        <>
          <label className="block text-sm text-muted">
            Prénom (facultatif)
            <input
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              maxLength={40}
              className="mt-1.5 block w-full max-w-xs rounded-md border border-border bg-bg px-3 py-2 text-sm text-text outline-none focus:border-text"
            />
          </label>
          <ul className="mt-6 flex flex-col gap-2">
            {GOALS.map((g) => (
              <li key={g.id}>
                <button onClick={() => setGoal(g.id)} className={option(goal === g.id)}>
                  <span className="font-medium">{g.title}</span>
                  <span className="mt-0.5 block text-muted">{g.text}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      ),
    },
    {
      title: "Où en es-tu ?",
      text: "Le tuteur adapte ses explications à ta situation. Facultatif, modifiable à tout moment.",
      body: (
        <ul className="flex flex-col gap-2">
          {STUDY_LEVELS.map((l) => (
            <li key={l.id}>
              <button onClick={() => setStudyLevel(studyLevel === l.id ? undefined : l.id)} aria-pressed={studyLevel === l.id} className={option(studyLevel === l.id)}>
                <span className="font-medium">{STUDY_LEVEL_LABEL[l.id]}</span>
                <span className="mt-0.5 block text-muted">{l.text}</span>
              </button>
            </li>
          ))}
        </ul>
      ),
    },
    {
      title: "Combien de temps par semaine ?",
      text: "Mieux vaut 5 heures tenues chaque semaine que 15 heures abandonnées au bout d'un mois.",
      body: (
        <div className="flex gap-6 text-4xl font-semibold tabular-nums tracking-tight">
          {HOURS.map((h) => (
            <button key={h} onClick={() => setHours(h)} aria-pressed={hours === h} className={hours === h ? "text-text" : "text-border hover:text-muted"}>
              {h}
            </button>
          ))}
          <span className="self-end pb-1 text-sm font-normal text-muted">heures</span>
        </div>
      ),
    },
    {
      title: "Quel budget pour les certifications ?",
      text: "Pour te proposer des objectifs réalistes. Modifiable à tout moment.",
      body: (
        <ul className="flex flex-col gap-2">
          {BUDGETS.map((b) => (
            <li key={b.value}>
              <button onClick={() => setBudget(b.value)} className={option(budget === b.value)}>
                {b.label}
              </button>
            </li>
          ))}
        </ul>
      ),
    },
  ];
  const current = steps[step];

  return (
    <div className="mx-auto max-w-xl">
      <p className="text-xs tabular-nums text-muted">
        {step + 1} / {steps.length}
      </p>
      <div key={step} className="animate-fade">
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">{current.title}</h1>
        <p className="mt-2 text-sm text-muted">{current.text}</p>
        <div className="mt-8">{current.body}</div>
      </div>
      <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
        <button onClick={() => setStep(step - 1)} disabled={step === 0} className={`${btn.ghost} -ml-2`}>
          ← Retour
        </button>
        {step < steps.length - 1 ? (
          <button onClick={() => setStep(step + 1)} disabled={step === 0 && !goal} className={btn.primary}>
            Continuer
          </button>
        ) : progress.diagnostic ? (
          // Test déjà passé : le plan en tient compte, inutile de le reproposer en premier.
          <button onClick={() => finish("/plan")} className={btn.primary}>Voir mon plan</button>
        ) : (
          <div className="flex flex-wrap gap-3">
            <button onClick={() => finish("/plan")} className={btn.secondary}>Voir mon plan</button>
            <button onClick={() => finish("/diagnostic")} className={btn.primary}>Passer le test de positionnement</button>
          </div>
        )}
      </div>
    </div>
  );
}
