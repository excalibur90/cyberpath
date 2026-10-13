/**
 * Question à choix multiple rédigée à la main. La bonne réponse est toujours la première option (mélangée à l'affichage).
 * Les quatre options ont une longueur et une forme comparables, avec des erreurs fréquentes comme distracteurs :
 * la bonne réponse ne doit pas se repérer à sa longueur (vérifié par « npm run check:qcm »).
 */
export type QuestionTuple = [concept: string, level: 1 | 2 | 3, question: string, options: [string, string, string, string], explanation: string];

/** Question ouverte : l'apprenant rédige, la correction s'appuie sur les points attendus. */
export interface StaticOpen {
  question: string;
  expectedPoints: string[];
}

/** Carte de révision (répétition espacée). */
export interface StaticCard {
  concept: string;
  front: string;
  back: string;
}

/**
 * Contenu fixe d'un module. Les identifiants sont dérivés de la position dans chaque liste
 * (ils servent au suivi de la révision) : on ajoute toujours à la fin, on ne réordonne pas.
 */
export interface ModuleContent {
  questions: QuestionTuple[];
  open: StaticOpen[];
  cards: StaticCard[];
}
