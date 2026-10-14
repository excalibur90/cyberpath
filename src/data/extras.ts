import { fondamentaux } from "./content/fondamentaux";
import { soc } from "./content/soc";
import type { ModuleContent, StaticCard, StaticOpen } from "./content/types";

export type { StaticCard, StaticOpen } from "./content/types";

/**
 * Contenu fixe par module, rédigé à la main (un fichier par parcours dans ./content) :
 * QCM, questions ouvertes et cartes de révision. Les leçons sont dans src/content/lessons/.
 */
export const moduleContent: Record<string, ModuleContent> = { ...fondamentaux, ...soc };

export const staticOpen: Record<string, StaticOpen[]> = Object.fromEntries(Object.entries(moduleContent).map(([id, c]) => [id, c.open]));

export const staticCards: Record<string, StaticCard[]> = Object.fromEntries(Object.entries(moduleContent).map(([id, c]) => [id, c.cards]));
