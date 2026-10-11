"use client";

import { useEffect, useRef, useState } from "react";
import { Markdown } from "@/components/Markdown";
import { useProgress } from "@/components/ProgressProvider";
import { btn } from "@/components/ui";
import { streamPost } from "@/lib/client";
import { costHint } from "@/lib/pricing";

type Variant = "essentiel" | "complet";

const VARIANTS: { id: Variant; label: string; text: string }[] = [
  { id: "essentiel", label: "Essentiel · 10 min", text: "Fiche synthétique : points clés, gestes, pièges. Idéale si tu as déjà des bases." },
  { id: "complet", label: "Complet · 30 min", text: "Cours détaillé, construit pas à pas depuis les bases, avec exemples et exercices." },
];

export function LessonView({
  moduleId,
  suggested,
  onAsk,
  onRead,
}: {
  moduleId: string;
  suggested: Variant;
  onAsk: (text: string) => void;
  onRead: () => void;
}) {
  const { settings } = useProgress();
  const [variant, setVariant] = useState<Variant>(suggested);
  const [markdown, setMarkdown] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [preparing, setPreparing] = useState(false);
  const [selection, setSelection] = useState<{ text: string; x: number; y: number } | null>(null);
  const abort = useRef<AbortController | null>(null);
  const container = useRef<HTMLDivElement>(null);
  const sentinel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/ai/lesson?moduleId=${encodeURIComponent(moduleId)}&variant=${variant}`)
      .then((r) => r.json())
      .then((d: { markdown: string | null; preparing?: boolean }) => {
        if (cancelled) return;
        setMarkdown(d.markdown);
        setPreparing(Boolean(d.preparing));
      })
      .catch(() => setError("Impossible de charger la leçon."))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [moduleId, variant]);

  useEffect(() => () => abort.current?.abort(), []);

  // La leçon est considérée comme lue quand on atteint sa fin.
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !markdown || busy) return;
    const obs = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        onRead();
        obs.disconnect();
      }
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, [markdown, busy, onRead]);

  async function generate() {
    setBusy(true);
    setError("");
    setMarkdown("");
    abort.current = new AbortController();
    try {
      await streamPost("/api/ai/lesson", { moduleId, variant }, setMarkdown, abort.current.signal);
    } catch (e) {
      if ((e as Error).name !== "AbortError") setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function onMouseUp() {
    const sel = window.getSelection();
    const text = sel?.toString().trim() ?? "";
    if (!sel || text.length < 3 || !container.current) return setSelection(null);
    const rect = sel.getRangeAt(0).getBoundingClientRect();
    const box = container.current.getBoundingClientRect();
    setSelection({ text: text.slice(0, 500), x: rect.left - box.left + rect.width / 2, y: rect.top - box.top });
  }

  return (
    <div>
      <div className="mb-8 flex flex-wrap gap-x-6 gap-y-2 text-sm" role="radiogroup" aria-label="Format de la leçon">
        {VARIANTS.map((v) => (
          <button
            key={v.id}
            role="radio"
            aria-checked={variant === v.id}
            disabled={busy}
            onClick={() => {
              setLoading(true);
              setMarkdown(null);
              setVariant(v.id);
            }}
            title={v.text}
            className={`text-left transition-colors ${variant === v.id ? "font-medium text-text" : "text-muted hover:text-text"}`}
          >
            {v.label}
            {v.id === suggested && <span className="ml-2 text-xs font-normal text-accent">conseillé</span>}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-muted">Chargement…</p>
      ) : !markdown && !busy ? (
        <div className="py-6">
          <p className="font-medium">Cette version de la leçon n&apos;a pas encore été rédigée.</p>
          <p className="mt-2 max-w-md text-sm text-muted">
            L&apos;IA la rédige à partir des objectifs du module, puis elle est enregistrée sur ton poste : tu ne la paies qu&apos;une seule fois.
          </p>
          {preparing && (
            <p className="mt-3 border-l-2 border-accent pl-3 text-sm">
              Cette leçon est en préparation à moitié prix (lot lancé depuis ton plan). Reviens dans quelques minutes, ou génère-la tout de suite au
              tarif normal.
            </p>
          )}
          {error && <p className="mt-4 text-sm text-danger">{error}</p>}
          <button onClick={generate} className={`${preparing ? btn.secondary : btn.primary} mt-5`}>
            Rédiger la leçon
            <span className="text-xs opacity-70">{costHint(settings?.provider, settings?.preset, "lesson", variant === "essentiel" ? "lessonShort" : undefined)}</span>
          </button>
        </div>
      ) : (
        <div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
            <span>
              {busy ? "Rédaction en cours…" : "Surligne un passage pour demander une explication au tuteur."}
            </span>
            {busy ? (
              <button onClick={() => abort.current?.abort()} className={btn.ghost}>Arrêter</button>
            ) : (
              <button onClick={generate} className={btn.ghost}>Régénérer</button>
            )}
          </div>
          {error && <p className="mb-4 text-sm text-danger">{error}</p>}
          <div ref={container} className="relative" onMouseUp={onMouseUp}>
            <Markdown>{markdown ?? ""}</Markdown>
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
          {!busy && (
            <p className="mt-10 text-xs text-muted">
              Contenu généré par l&apos;IA. En cas de doute, vérifie avec les ressources officielles de l&apos;étape « Pratiquer ».
            </p>
          )}
        </div>
      )}
    </div>
  );
}
