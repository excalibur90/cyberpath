"use client";

import { useEffect, useId, useRef, useState } from "react";

/** En dessous de cette largeur (px), les schémas sont dessinés d'emblée en version compacte. */
const NARROW = 560;
/** Réduction maximale : au-delà, le texte devient illisible, on préfère faire défiler le schéma. */
const MIN_SCALE = 0.8;

/** Numéro de rendu : Mermaid efface du document tout élément portant l'identifiant qu'il réutilise. */
let renders = 0;

/** Lit une couleur du thème courant pour que les schémas suivent le mode clair ou sombre. */
function cssVar(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

const isChain = (code: string) => /^(flowchart|graph)\s+LR\b/.test(code) && !/\bsubgraph\b/.test(code);
const isSequence = (code: string) => /^sequenceDiagram\b/.test(code);

/**
 * Version compacte, pour un schéma qui ne tient pas en largeur : une chaîne « flowchart LR » passe en vertical,
 * et un diagramme de séquence resserre ses acteurs en retournant à la ligne dans les messages.
 */
function adapt(code: string, compact: boolean) {
  if (!compact) return code;
  if (isChain(code)) return code.replace(/^(flowchart|graph)\s+LR/, "$1 TB");
  if (isSequence(code)) {
    const config = { sequence: { wrap: true, width: 120, actorMargin: 24, boxMargin: 6, noteMargin: 8, messageMargin: 28 } };
    // Les retours à la ligne imposés empêchent Mermaid d'ajuster la largeur des notes : il replie lui-même.
    return `%%{init: ${JSON.stringify(config)}}%%\n${code.replace(/<br\s*\/?>/g, " ")}`;
  }
  return code;
}

/** Schéma Mermaid (séquence, flux, architecture…) rendu côté navigateur, chargé seulement quand il est affiché. */
export function Mermaid({ code }: { code: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [theme, setTheme] = useState(0);
  const [diagram, setDiagram] = useState<{ svg: string; natural: number } | null>(null);
  const [error, setError] = useState(false);
  // Largeur à laquelle la version normale s'est révélée trop large : jusque-là, on dessine en compact.
  const [tooWideAt, setTooWideAt] = useState(0);
  const compact = (width > 0 && width < NARROW) || width <= tooWideAt;

  // Largeur disponible ; reste à 0 tant que l'étape de la leçon est masquée.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    setWidth(el.clientWidth);
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Redessine le schéma quand le thème change (bouton ou réglage du système).
  useEffect(() => {
    const bump = () => setTheme((t) => t + 1);
    const mo = new MutationObserver(bump);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const mq = matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", bump);
    return () => {
      mo.disconnect();
      mq.removeEventListener("change", bump);
    };
  }, []);

  const visible = width > 0;
  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    // La police doit être chargée avant que Mermaid mesure les textes.
    Promise.all([import("mermaid"), document.fonts.ready]).then(async ([{ default: mermaid }]) => {
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: "strict",
        theme: "base",
        // Nom réel de la police : Mermaid mesure le texte avec, une variable CSS fausserait la taille des boîtes.
        fontFamily: `${cssVar("--font-geist-sans") || "system-ui"}, system-ui, sans-serif`,
        themeVariables: {
          background: cssVar("--bg"),
          primaryColor: cssVar("--surface-2"),
          primaryBorderColor: cssVar("--border"),
          primaryTextColor: cssVar("--text"),
          secondaryColor: cssVar("--accent-soft"),
          tertiaryColor: cssVar("--bg"),
          lineColor: cssVar("--muted"),
          textColor: cssVar("--text"),
          actorBkg: cssVar("--surface-2"),
          actorBorder: cssVar("--border"),
          actorTextColor: cssVar("--text"),
          signalColor: cssVar("--text"),
          signalTextColor: cssVar("--text"),
          labelTextColor: cssVar("--text"),
          loopTextColor: cssVar("--text"),
          noteBkgColor: cssVar("--accent-soft"),
          noteBorderColor: cssVar("--accent"),
          noteTextColor: cssVar("--text"),
          edgeLabelBackground: cssVar("--accent-soft"),
          fontSize: "14px",
        },
      });
      try {
        const { svg } = await mermaid.render(`m${id}-${++renders}`, adapt(code, compact));
        const natural = Number(/viewBox="[^"]*?\s([\d.]+)\s[\d.]+"/.exec(svg)?.[1]) || 0;
        if (cancelled) return;
        setDiagram({ svg, natural });
        // Trop large même réduit au maximum : on redessine en compact si ce type de schéma le permet.
        const available = box.current?.clientWidth ?? 0;
        if (!compact && natural * MIN_SCALE > available && (isChain(code) || isSequence(code))) setTooWideAt(available);
      } catch {
        if (!cancelled) setError(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [code, id, visible, compact, theme]);

  // Jamais agrandi ; réduit pour tenir dans la largeur, mais pas au point de rendre le texte illisible.
  const display = diagram?.natural ? Math.round(diagram.natural <= width ? diagram.natural : Math.max(width, diagram.natural * MIN_SCALE)) : 0;
  const scrolls = display > width + 1;

  if (error) return <pre className="text-xs text-muted">{code}</pre>;
  return (
    <figure className="my-8 rounded-lg border border-border">
      <div className="overflow-x-auto p-4">
        <div ref={box}>
          {diagram ? (
            <div className="mermaid-svg mx-auto" style={display ? { width: display } : undefined} dangerouslySetInnerHTML={{ __html: diagram.svg }} />
          ) : (
            <div className="h-32 animate-pulse rounded bg-surface-2" />
          )}
        </div>
      </div>
      {scrolls && <figcaption className="border-t border-border px-4 py-2 text-xs text-muted">Fais glisser pour voir tout le schéma →</figcaption>}
    </figure>
  );
}
