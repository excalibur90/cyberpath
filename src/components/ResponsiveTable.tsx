"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** En dessous de cette largeur (px), un tableau trop serré passe en cartes empilées. */
const NARROW = 640;

/**
 * Tableau de leçon qui reste lisible sur téléphone : il défile horizontalement s'il déborde un peu,
 * et devient une pile de cartes (une par ligne) quand il faudrait le compresser beaucoup.
 */
export function ResponsiveTable({ children }: { children: ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrap.current;
    const table = el?.querySelector("table");
    if (!el || !table) return;
    let last = 0;
    let frame = 0;
    const measure = () => {
      const avail = el.parentElement?.clientWidth ?? 0;
      if (!avail || avail === last) return;
      last = avail;
      // Largeur sans aucun retour à la ligne, puis largeur minimale (chaque mot sur sa ligne).
      table.classList.remove("stacked");
      table.style.width = "max-content";
      const natural = table.offsetWidth;
      table.style.width = "min-content";
      const minimal = table.offsetWidth;
      table.style.width = "";
      const columns = table.rows[0]?.cells.length ?? 0;
      // En cartes s'il faudrait faire défiler le tableau, ou le comprimer au point d'avoir un mot par ligne.
      table.classList.toggle("stacked", avail < NARROW && columns >= 3 && (minimal > avail || natural > avail * 1.5));
    };
    // Mesure hors du rappel de l'observateur : changer la mise en page dedans provoquerait une boucle.
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    });
    measure();
    if (el.parentElement) ro.observe(el.parentElement);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={wrap} className="table-wrap">
      <table>{children}</table>
    </div>
  );
}
