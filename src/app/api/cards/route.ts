import { mergedBank } from "@/data/staticBank";
import { allModules } from "@/data/tracks";
import { listBanks } from "@/lib/store";
import type { Flashcard } from "@/lib/types";

/** Toutes les cartes de révision (fixes et générées), groupées par module. */
export async function GET() {
  const generated = new Map((await listBanks()).map((b) => [b.moduleId, b]));
  const cards: Record<string, Flashcard[]> = {};
  for (const { module } of allModules) {
    const list = mergedBank(module.id, generated.get(module.id) ?? null).cards;
    if (list.length) cards[module.id] = list;
  }
  return Response.json({ cards });
}
