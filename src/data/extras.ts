/**
 * Contenu fixe par module, rédigé à la main : questions ouvertes (corrigées par l'IA si elle est configurée)
 * et cartes de révision. Les QCM sont dans questions.ts, les leçons dans src/content/lessons/.
 */
export interface StaticOpen {
  question: string;
  expectedPoints: string[];
}

export interface StaticCard {
  concept: string;
  front: string;
  back: string;
}

export const staticOpen: Record<string, StaticOpen[]> = {};

export const staticCards: Record<string, StaticCard[]> = {};
