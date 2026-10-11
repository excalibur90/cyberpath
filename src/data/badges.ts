import { countValidated, streak, trackCompletion } from "@/lib/learning";
import type { Progress } from "@/lib/types";
import { tracks } from "./tracks";

export interface Badge {
  id: string;
  label: string;
  description: string;
  test: (p: Progress, now: number) => boolean;
}

const trackDone = (id: string) => (p: Progress) => trackCompletion(p, tracks.find((t) => t.id === id)!).ratio === 1;

export const BADGES: Badge[] = [
  { id: "lucidite", label: "Lucidité", description: "Passer le test de positionnement", test: (p) => Boolean(p.diagnostic) },
  { id: "premier-pas", label: "Premier pas", description: "Valider un premier module", test: (p) => countValidated(p) >= 1 },
  { id: "sans-filet", label: "Sans filet", description: "Réussir un test express", test: (p) => p.counters.expressPassed >= 1 },
  { id: "curieux", label: "Esprit curieux", description: "Échanger 50 messages avec le tuteur", test: (p) => p.counters.tutorMessages >= 50 },
  { id: "regulier", label: "Régularité", description: "7 jours d'activité d'affilée", test: (p, now) => streak(p.activity, now) >= 7 },
  { id: "marathon", label: "Marathon", description: "30 jours d'activité d'affilée", test: (p, now) => streak(p.activity, now) >= 30 },
  { id: "memoire", label: "Mémoire d'éléphant", description: "100 révisions de cartes", test: (p) => p.counters.reviews >= 100 },
  { id: "veilleur", label: "Veilleur", description: "Lire 20 articles de veille", test: (p) => p.counters.articlesRead >= 20 },
  {
    id: "maitrise",
    label: "Maîtrise",
    description: "Atteindre 80 % de maîtrise sur 20 notions",
    test: (p) => Object.values(p.concepts).filter((c) => c.mastery >= 80).length >= 20,
  },
  { id: "fondations", label: "Fondations solides", description: "Valider tout le parcours Fondamentaux", test: trackDone("fondamentaux") },
  { id: "sentinelle", label: "Sentinelle", description: "Valider tout le parcours SOC", test: trackDone("soc") },
  { id: "conformite", label: "Gardien de la conformité", description: "Valider tout le parcours GRC", test: trackDone("grc") },
  { id: "cloud", label: "Gardien du cloud", description: "Valider tout le parcours Cloud", test: trackDone("cloud") },
];

export function newlyEarned(p: Progress, now: number) {
  return BADGES.filter((b) => !p.badges.includes(b.id) && b.test(p, now));
}
