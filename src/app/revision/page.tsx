"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Flashcards, type DeckCard } from "@/components/Flashcards";
import { useProgress } from "@/components/ProgressProvider";
import { PageHeader, SectionTitle, btn } from "@/components/ui";
import { findModule } from "@/data/tracks";
import { dueCardIds } from "@/lib/learning";
import type { Flashcard } from "@/lib/types";

const SESSION_SIZE = 20;
const BOX_LABEL = ["Nouvelles", "1 j", "3 j", "1 sem.", "2 sem.", "1 mois", "3 mois"];

export default function RevisionPage() {
  const { progress, loaded, loadedAt } = useProgress();
  const [cards, setCards] = useState<Record<string, Flashcard[]> | null>(null);
  const [session, setSession] = useState<DeckCard[] | null>(null);

  useEffect(() => {
    fetch("/api/cards")
      .then((r) => r.json())
      .then((d: { cards: Record<string, Flashcard[]> }) => setCards(d.cards))
      .catch(() => setCards({}));
  }, []);

  if (!loaded || !cards) return <p className="text-sm text-muted">Chargement…</p>;

  const byId = new Map<string, DeckCard>();
  for (const [moduleId, list] of Object.entries(cards)) {
    const title = findModule(moduleId)?.module.title;
    for (const c of list) byId.set(c.id, { card: c, moduleId, moduleTitle: title });
  }
  const due = dueCardIds(progress, loadedAt).filter((id) => byId.has(id));
  const inDeck = Object.keys(progress.cards).filter((id) => byId.has(id));
  const boxes = BOX_LABEL.map((_, i) => inDeck.filter((id) => progress.cards[id].box === i).length);
  const max = Math.max(...boxes, 1);

  return (
    <div className="animate-fade">
      <PageHeader
        title="Révision"
        subtitle="Chaque carte revient juste avant que tu l'oublies. Dix minutes par jour suffisent à garder en mémoire ce que tu as appris."
      />

      {session ? (
        <div>
          <Flashcards deck={session} />
          <button onClick={() => setSession(null)} className={`${btn.ghost} mt-6 -ml-2`}>← Terminer</button>
        </div>
      ) : (
        <div className="flex flex-col gap-14">
          <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-5xl font-semibold tabular-nums tracking-tight">{due.length}</p>
              <p className="mt-1 text-sm text-muted">carte(s) à réviser maintenant</p>
            </div>
            <div className="flex flex-wrap gap-3">
              {due.length > 0 ? (
                <button onClick={() => setSession(due.slice(0, SESSION_SIZE).map((id) => byId.get(id)!))} className={btn.primary}>
                  Commencer · {Math.min(due.length, SESSION_SIZE)} cartes
                </button>
              ) : (
                inDeck.length > 0 && (
                  <button
                    onClick={() => {
                      // Révision libre : les cartes les plus fragiles d'abord.
                      const weakest = [...inDeck].sort((a, b) => progress.cards[a].box - progress.cards[b].box).slice(0, SESSION_SIZE);
                      setSession(weakest.map((id) => byId.get(id)!));
                    }}
                    className={btn.secondary}
                  >
                    Réviser les plus fragiles
                  </button>
                )
              )}
            </div>
          </section>

          {inDeck.length > 0 ? (
            <section>
              <SectionTitle>Solidité de ta mémoire</SectionTitle>
              <p className="mb-6 text-sm text-muted">Chaque bonne réponse fait passer la carte à l&apos;intervalle suivant.</p>
              <div className="flex h-28 items-end gap-3">
                {boxes.map((n, i) => (
                  <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
                    <span className="text-xs tabular-nums text-muted">{n}</span>
                    <div className="w-full rounded-sm bg-accent" style={{ height: `${(n / max) * 72 + 2}px`, opacity: 0.25 + (i / boxes.length) * 0.75 }} />
                    <span className="text-[10px] text-muted">{BOX_LABEL[i]}</span>
                  </div>
                ))}
              </div>
            </section>
          ) : (
            <section className="border-t border-border pt-8">
              <p className="font-medium">Pas encore de cartes</p>
              <p className="mt-1 max-w-lg text-sm text-muted">
                Chaque module a 10 cartes, créées avec sa banque de questions. Elles arrivent ici quand tu valides un module, ou depuis
                l&apos;étape « Réviser » d&apos;un module.
              </p>
              <Link href="/parcours" className={`${btn.secondary} mt-5`}>Aller aux parcours</Link>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
