"use client";

import { useEffect, useRef, useState } from "react";
import { LessonAudio } from "@/components/LessonAudio";
import { Markdown, headings } from "@/components/Markdown";
import { trackColor } from "@/components/visual";
import { findModule } from "@/data/tracks";
import type { Module } from "@/lib/types";

/** Leçon rédigée à l'avance : lecture ou écoute, table des matières, et tuteur au surlignage. */
export function LessonView({
  module,
  markdown,
  onAsk,
  onRead,
}: {
  module: Module;
  markdown: string | null;
  onAsk: (text: string) => void;
  onRead: () => void;
}) {
  const [selection, setSelection] = useState<{ text: string; x: number; y: number } | null>(null);
  const [activeId, setActiveId] = useState("");
  // Avancement de la lecture (0 à 1), ou -1 quand la leçon n'est pas affichée.
  const [read, setRead] = useState(-1);
  const container = useRef<HTMLDivElement>(null);
  const sentinel = useRef<HTMLDivElement>(null);
  const toc = markdown ? headings(markdown) : [];
  const minutes = markdown ? Math.max(3, Math.round(markdown.split(/\s+/).length / 200)) : 0;

  // La leçon est considérée comme lue quand on atteint sa fin.
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !markdown) return;
    const obs = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        onRead();
        obs.disconnect();
      }
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, [markdown, onRead]);

  // Barre d'avancement de la lecture, fixée en haut de l'écran.
  useEffect(() => {
    const measure = () => {
      const el = container.current;
      if (!el || !el.offsetParent) return setRead(-1);
      const rect = el.getBoundingClientRect();
      // Arrondi au pour cent : évite de redessiner à chaque pixel de défilement.
      setRead(Math.round(Math.max(0, Math.min(1, (window.innerHeight * 0.4 - rect.top) / rect.height)) * 100) / 100);
    };
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    const visibility = new MutationObserver(measure);
    const section = container.current?.closest("section");
    if (section) visibility.observe(section, { attributes: true, attributeFilter: ["hidden"] });
    return () => {
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
      visibility.disconnect();
    };
  }, [markdown]);

  // Table des matières : met en évidence la section en cours de lecture.
  useEffect(() => {
    const root = container.current;
    if (!root || !toc.length) return;
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActiveId(visible.target.id);
      },
      { rootMargin: "0px 0px -70% 0px" },
    );
    root.querySelectorAll("h2[id]").forEach((h) => obs.observe(h));
    return () => obs.disconnect();
  }, [markdown, toc.length]);

  function onMouseUp() {
    const sel = window.getSelection();
    const text = sel?.toString().trim() ?? "";
    if (!sel || text.length < 3 || !container.current) return setSelection(null);
    const rect = sel.getRangeAt(0).getBoundingClientRect();
    const box = container.current.getBoundingClientRect();
    setSelection({ text: text.slice(0, 500), x: rect.left - box.left + rect.width / 2, y: rect.top - box.top });
  }

  if (!markdown) {
    return (
      <div className="py-4">
        <p className="font-medium">La leçon de ce module est en cours de rédaction.</p>
        <p className="mt-2 max-w-lg text-sm text-muted">
          En attendant, appuie-toi sur les objectifs, les ressources de l&apos;étape « Pratiquer » et le tuteur, qui connaît le programme du module.
        </p>
        <ul className="mt-4 flex list-disc flex-col gap-1 pl-5 text-sm marker:text-muted">
          {module.objectives.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div className="grid gap-10 xl:grid-cols-[1fr_13rem]">
      {read >= 0 && (
        <div className="fixed inset-x-0 top-0 z-40 h-1 bg-transparent" aria-hidden>
          <div className="h-full rounded-r-full transition-[width] duration-150" style={{ width: `${read * 100}%`, background: trackColor(findModule(module.id)?.track.id ?? "") }} />
        </div>
      )}
      <div className="min-w-0">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <p className="text-xs text-muted">≈ {minutes} min de lecture · surligne un passage pour le faire expliquer par le tuteur</p>
          {/* Écouter jusqu'au bout compte comme une lecture complète. */}
          <LessonAudio root={container} onFinished={onRead} />
        </div>
        <div ref={container} className="relative max-w-2xl" onMouseUp={onMouseUp}>
          <Markdown>{markdown}</Markdown>
          {selection && (
            <button
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                onAsk(`Peux-tu m'expliquer ce passage de la leçon, avec un exemple concret ?\n\n« ${selection.text} »`);
                setSelection(null);
              }}
              className="animate-fade absolute z-10 -translate-x-1/2 -translate-y-full rounded-md bg-text px-3 py-1.5 text-xs font-medium text-bg shadow-md"
              style={{ left: selection.x, top: selection.y - 6 }}
            >
              Demander au tuteur
            </button>
          )}
        </div>
        <div ref={sentinel} className="h-1" />
      </div>

      {toc.length > 2 && (
        <nav className="hidden xl:block" aria-label="Sommaire de la leçon">
          <div className="sticky top-10">
            <p className="mb-3 text-xs text-muted">Sommaire</p>
            <ul className="flex flex-col gap-1.5 border-l border-border text-xs">
              {toc.map((h) => (
                <li key={h.id}>
                  <a
                    href={`#${h.id}`}
                    className={`-ml-px block border-l-2 py-0.5 pl-3 leading-snug transition-colors ${
                      activeId === h.id ? "border-accent text-text" : "border-transparent text-muted hover:text-text"
                    }`}
                  >
                    {h.text}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      )}
    </div>
  );
}
