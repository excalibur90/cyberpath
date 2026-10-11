import { listBanks } from "@/lib/store";
import type { Flashcard } from "@/lib/types";

/** Toutes les cartes de révision déjà générées, groupées par module. */
export async function GET() {
  const banks = await listBanks();
  const cards: Record<string, Flashcard[]> = {};
  for (const b of banks) cards[b.moduleId] = b.cards;
  return Response.json({ cards });
}
