"use client";

import { ArrowRight, Brain, Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Flashcards, type DeckCard } from "@/components/Flashcards";
import { useProgress } from "@/components/ProgressProvider";
import { PageHeader, btn } from "@/components/ui";
import { Bar, Ring, TrackIcon, trackVars } from "@/components/visual";
import { findModule, tracks } from "@/data/tracks";
import { dueCardIds, newCardState } from "@/lib/learning";
import type { Flashcard } from "@/lib/types";
import { PageSkeleton } from "@/components/Skeleton";

const SESSION_SIZE = 20;
const BOX_LABEL = ["Nouvelles", "1 j", "3 j", "1 sem.", "2 sem.", "1 mois", "3 mois"];

export default function RevisionPage() {
  const { progress, loaded, loadedAt, update } = useProgress();
  const [cards, setCards] = useState<Record<string, Flashcard[]> | null>(null);
  const [session, setSession] = useState<DeckCard[] | null>(null);

  useEffect(() => {
    fetch("/api/cards")
      .then((r) => r.json())
      .then((d: { cards: Record<string, Flashcard[]> }) => setCards(d.cards))
      .catch(() => setCards({}));
  }, []);

  if (!loaded || !cards) return <PageSkeleton />;

  const byId = new Map<string, DeckCard>();
  for (const [moduleId, list] of Object.entries(cards)) {
    const title = findModule(moduleId)?.module.title;
    for (const c of list) byId.set(c.id, { card: c, moduleId, moduleTitle: title });
  }
  const due = dueCardIds(progress, loadedAt).filter((id) => byId.has(id));
  const inDeck = Object.keys(progress.cards).filter((id) => byId.has(id));
  const boxes = BOX_LABEL.map((_, i) => inDeck.filter((id) => progress.cards[id].box === i).length);
  const max = Math.max(...boxes, 1);
  const solid = inDeck.filter((id) => progress.cards[id].box >= 3).length;

  // Cartes des modules dont la leçon est lue mais qui ne sont pas encore dans la révision.
  const fromRead = Object.entries(cards)
    .filter(([moduleId]) => progress.modules[moduleId]?.lessonRead || progress.modules[moduleId]?.status === "valide")
    .flatMap(([, list]) => list.filter((c) => !progress.cards[c.id]));

  function addFromRead() {
    const now = Date.now();
    update((p) => {
      const next = { ...p.cards };
      for (const c of fromRead) next[c.id] ??= newCardState(now);
      return { ...p, cards: next };
    });
  }

  if (session) {
    return (
      <div className="animate-fade">
        <PageHeader title="Révision" />
        <Flashcards deck={session} />
        <button onClick={() => setSession(null)} className={`${btn.ghost} mt-6 -ml-2`}>← Terminer</button>
      </div>
    );
  }

  return (
    <div className="animate-fade flex flex-col gap-10">
      <PageHeader title="Révision" subtitle="Chaque carte revient juste avant que tu l'oublies. Dix minutes par jour suffisent à garder en mémoire ce que tu as appris." />

      <section className="-mt-4 flex flex-col gap-6 rounded-3xl border border-border bg-[linear-gradient(135deg,var(--accent-soft),var(--bg)_70%)] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="flex items-center gap-5">
          <Ring value={inDeck.length ? solid / inDeck.length : 0} size={84} stroke={7}>
            <Brain size={26} className="text-accent" strokeWidth={1.6} />
          </Ring>
          <div>
            <p className="text-4xl font-semibold tabular-nums tracking-tight">{due.length}</p>
            <p className="text-sm text-muted">carte{due.length > 1 ? "s" : ""} à réviser maintenant</p>
            {inDeck.length > 0 && (
              <p className="mt-1 text-xs text-muted">
                {solid}/{inDeck.length} cartes solidement mémorisées
              </p>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          {due.length > 0 ? (
            <button onClick={() => setSession(due.slice(0, SESSION_SIZE).map((id) => byId.get(id)!))} className={`${btn.primary} rounded-xl px-4 py-2.5`}>
              Commencer · {Math.min(due.length, SESSION_SIZE)} cartes <ArrowRight size={16} />
            </button>
          ) : (
            inDeck.length > 0 && (
              <button
                onClick={() => {
                  // Révision libre : les cartes les plus fragiles d'abord.
                  const weakest = [...inDeck].sort((a, b) => progress.cards[a].box - progress.cards[b].box).slice(0, SESSION_SIZE);
                  setSession(weakest.map((id) => byId.get(id)!));
                }}
                className={`${btn.secondary} rounded-xl`}
              >
                Réviser les plus fragiles
              </button>
            )
          )}
          {fromRead.length > 0 && (
            <button onClick={addFromRead} className={`${btn.secondary} rounded-xl`}>
              <Plus size={15} /> Ajouter les {fromRead.length} cartes de mes leçons lues
            </button>
          )}
        </div>
      </section>

      {inDeck.length > 0 ? (
        <div className="grid gap-8 md:grid-cols-[1.3fr_1fr]">
          <section className="rounded-2xl border border-border p-5">
            <h2 className="text-sm font-semibold">Solidité de ta mémoire</h2>
            <p className="mb-6 mt-1 text-xs text-muted">Chaque bonne réponse fait passer la carte à l&apos;intervalle suivant.</p>
            <div className="flex h-32 items-end gap-2">
              {boxes.map((n, i) => (
                <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                  <span className="text-xs tabular-nums text-muted">{n}</span>
                  <div
                    className="w-full rounded-md bg-accent transition-all duration-700"
                    style={{ height: `${(n / max) * 70 + 4}%`, opacity: 0.25 + (i / (boxes.length - 1)) * 0.75 }}
                  />
                  <span className="whitespace-nowrap text-[10px] text-muted">{BOX_LABEL[i]}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-border p-5">
            <h2 className="mb-4 text-sm font-semibold">Par parcours</h2>
            <ul className="flex flex-col gap-4">
              {tracks.map((t) => {
                const ids = t.modules.flatMap((m) => (cards[m.id] ?? []).map((c) => c.id));
                const mine = ids.filter((id) => progress.cards[id]);
                const strong = mine.filter((id) => progress.cards[id].box >= 3).length;
                return (
                  <li key={t.id} style={trackVars(t.id)} className="flex items-center gap-3">
                    <TrackIcon trackId={t.id} size={32} />
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between gap-2 text-xs">
                        <span className="truncate font-medium">{t.title.split(" –")[0]}</span>
                        <span className="tabular-nums text-muted">
                          {mine.length}/{ids.length}
                        </span>
                      </div>
                      <Bar value={ids.length ? (strong / ids.length) * 100 : 0} color="var(--tc)" className="mt-1.5" />
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 text-[11px] text-muted">Barre : part des cartes du parcours solidement mémorisées.</p>
          </section>
        </div>
      ) : (
        <section className="grid items-center gap-8 rounded-2xl border border-border p-6 md:grid-cols-[1fr_1.1fr]">
          <div>
            <h2 className="font-semibold">Pourquoi réviser ?</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Sans révision, on oublie l&apos;essentiel d&apos;une leçon en quelques jours. Chaque rappel au bon moment remonte la courbe, et
              l&apos;oubli suivant est plus lent : c&apos;est la répétition espacée.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Chaque module a 8 ou 9 cartes, rédigées avec sa leçon. Elles arrivent ici quand tu valides le module, ou depuis l&apos;étape
              « Réviser » d&apos;un module.
            </p>
            <Link href="/parcours" className={`${btn.secondary} mt-5 rounded-xl`}>
              Aller aux parcours <ArrowRight size={15} />
            </Link>
          </div>
          <ForgettingCurve />
        </section>
      )}
    </div>
  );
}

/** Courbe de l'oubli : sans révision (pointillés) et avec des rappels espacés (trait plein). */
function ForgettingCurve() {
  // Chaque rappel remonte la mémoire à 100 %, puis l'oubli suivant est plus lent.
  const reviews = [0, 60, 150, 290];
  const decay = [28, 55, 110, 220];
  const pts: string[] = [];
  reviews.forEach((start, i) => {
    const end = reviews[i + 1] ?? 400;
    for (let x = start; x <= end; x += 5) pts.push(`${x},${20 + 120 * (1 - Math.exp(-(x - start) / decay[i]))}`);
  });
  const noReview = Array.from({ length: 81 }, (_, i) => i * 5).map((x) => `${x},${20 + 120 * (1 - Math.exp(-x / 28))}`);
  return (
    <figure>
      <svg viewBox="-30 0 440 175" className="w-full" role="img" aria-label="Courbe de l'oubli avec et sans révision">
        <line x1="0" y1="140" x2="400" y2="140" stroke="var(--border)" />
        <line x1="0" y1="10" x2="0" y2="140" stroke="var(--border)" />
        <text x="-6" y="24" textAnchor="end" fontSize="10" fill="var(--muted)">100 %</text>
        <text x="-6" y="143" textAnchor="end" fontSize="10" fill="var(--muted)">0</text>
        <polyline points={noReview.join(" ")} fill="none" stroke="var(--muted)" strokeWidth="1.5" strokeDasharray="4 4" />
        <polyline points={pts.join(" ")} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round" />
        {reviews.slice(1).map((x) => (
          <circle key={x} cx={x} cy={20} r="4" fill="var(--accent)" />
        ))}
        <text x="200" y="162" textAnchor="middle" fontSize="10" fill="var(--muted)">temps →</text>
      </svg>
      <figcaption className="mt-2 flex flex-wrap justify-center gap-x-5 gap-y-1 text-[11px] text-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded bg-accent" /> avec révisions (points)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-4 border-t border-dashed border-muted" /> sans révision
        </span>
      </figcaption>
    </figure>
  );
}
