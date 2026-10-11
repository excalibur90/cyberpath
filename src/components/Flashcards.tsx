"use client";

import { useCallback, useEffect, useState } from "react";
import { useProgress } from "@/components/ProgressProvider";
import { Kbd, btn } from "@/components/ui";
import { XP, addXp, conceptKey, reviewCard, updateMastery, type Rating } from "@/lib/learning";
import type { Flashcard } from "@/lib/types";

export interface DeckCard {
  card: Flashcard;
  moduleId: string;
  moduleTitle?: string;
}

const RATINGS: { value: Rating; label: string; hint: string }[] = [
  { value: 0, label: "À revoir", hint: "dans 10 min" },
  { value: 1, label: "Difficile", hint: "bientôt" },
  { value: 2, label: "Bien", hint: "plus tard" },
  { value: 3, label: "Facile", hint: "bien plus tard" },
];

/** Session de révision espacée : on se teste avant de voir la réponse (rappel actif), puis on s'auto-évalue. */
export function Flashcards({ deck, onFinish }: { deck: DeckCard[]; onFinish?: () => void }) {
  const { update, notify } = useProgress();
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [stats, setStats] = useState({ done: 0, good: 0 });
  const current = deck[index];

  const rate = useCallback(
    (rating: Rating) => {
      if (!current || !flipped) return;
      const now = Date.now();
      const k = conceptKey(current.moduleId, current.card.concept);
      update((p) =>
        addXp(
          {
            ...p,
            cards: { ...p.cards, [current.card.id]: reviewCard(p.cards[current.card.id], rating, now) },
            concepts: { ...p.concepts, [k]: updateMastery(p.concepts[k], rating >= 2, now, 0.5) },
            counters: { ...p.counters, reviews: p.counters.reviews + 1 },
          },
          XP.cardReview,
          now,
        ),
      );
      const next = { done: stats.done + 1, good: stats.good + (rating >= 2 ? 1 : 0) };
      setStats(next);
      setFlipped(false);
      if (index + 1 >= deck.length) {
        notify(`+${next.done * XP.cardReview} XP · ${next.done} carte(s) révisée(s)`, "xp");
        onFinish?.();
      }
      setIndex(index + 1);
    },
    [current, flipped, update, stats, index, deck.length, notify, onFinish],
  );

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement) return;
      if (e.key === " " && !flipped) {
        e.preventDefault();
        setFlipped(true);
      } else if (flipped && ["1", "2", "3", "4"].includes(e.key)) {
        rate((Number(e.key) - 1) as Rating);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flipped, rate]);

  if (!current) {
    return (
      <div className="animate-fade py-6">
                <p className="font-medium">Session terminée</p>
        {stats.done > 0 && (
          <p className="mt-1 text-sm text-muted">
            {stats.done} carte(s) révisée(s), {Math.round((stats.good / stats.done) * 100)} % de réussite. Les cartes réussies reviendront
            plus tard, les autres bientôt.
          </p>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between text-sm text-muted">
        <span>
          Carte {index + 1}/{deck.length}
          {current.moduleTitle && ` · ${current.moduleTitle}`}
        </span>
        <span className="text-xs">{current.card.concept}</span>
      </div>
      <div className="mb-6 h-0.5 overflow-hidden rounded-full bg-surface-2">
        <div className="h-full bg-accent transition-all" style={{ width: `${(index / deck.length) * 100}%` }} />
      </div>

      <div key={`${current.card.id}-${flipped}`} className="animate-fade min-h-48 rounded-lg border border-border p-8">
        <p className="text-xs text-muted">{flipped ? "Réponse" : "Question"}</p>
        <p className="mt-3 whitespace-pre-wrap text-lg">{current.card.front}</p>
        {flipped && <p className="mt-6 whitespace-pre-wrap border-t border-border pt-6 leading-relaxed">{current.card.back}</p>}
      </div>

      {!flipped ? (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button onClick={() => setFlipped(true)} className={btn.primary}>
            Afficher la réponse
          </button>
          <span className="text-xs text-muted">
            Essaie de répondre de tête d&apos;abord · <Kbd>Espace</Kbd>
          </span>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {RATINGS.map((r) => (
            <button key={r.value} onClick={() => rate(r.value)} className="rounded-md border border-border px-3 py-2 text-sm transition-colors hover:border-text">
              {r.label}
              <span className="mt-0.5 block text-xs text-muted">
                <Kbd>{r.value + 1}</Kbd> {r.hint}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
