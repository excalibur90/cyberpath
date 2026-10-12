"use client";

import { useEffect, useId, useState } from "react";

/** Lit une couleur du thème courant pour que les schémas suivent le mode clair ou sombre. */
function cssVar(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

/** Schéma Mermaid (séquence, flux, architecture…) rendu côté navigateur, chargé seulement quand il y en a un. */
export function Mermaid({ code }: { code: string }) {
  const id = useId().replace(/:/g, "");
  const [svg, setSvg] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    import("mermaid").then(async ({ default: mermaid }) => {
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: "strict",
        theme: "base",
        fontFamily: "var(--font-geist-sans), system-ui, sans-serif",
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
          signalColor: cssVar("--text"),
          noteBkgColor: cssVar("--accent-soft"),
          noteBorderColor: cssVar("--accent"),
          fontSize: "14px",
        },
      });
      try {
        const { svg } = await mermaid.render(`m${id}`, code);
        if (!cancelled) setSvg(svg);
      } catch {
        if (!cancelled) setError(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [code, id]);

  if (error) return <pre className="text-xs text-muted">{code}</pre>;
  return (
    <figure className="my-8 overflow-x-auto rounded-lg border border-border p-4">
      {svg ? (
        <div className="mermaid-svg flex justify-center" dangerouslySetInnerHTML={{ __html: svg }} />
      ) : (
        <div className="h-32 animate-pulse rounded bg-surface-2" />
      )}
    </figure>
  );
}
