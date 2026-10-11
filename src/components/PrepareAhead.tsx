"use client";

import { useCallback, useEffect, useState } from "react";
import { useProgress } from "@/components/ProgressProvider";
import { SectionTitle, btn } from "@/components/ui";
import { postJson } from "@/lib/client";
import { formatUsd } from "@/lib/pricing";
import type { PrepBatch } from "@/lib/types";

interface Scope {
  label: string;
  moduleIds: string[];
}

/**
 * Prépare en lot les leçons et les quiz des prochains modules via l'API Batch (moitié prix) :
 * plus d'attente pendant l'étude, et un coût divisé par deux.
 */
export function PrepareAhead({ scopes }: { scopes: Scope[] }) {
  const { settings, notify } = useProgress();
  const [scope, setScope] = useState(0);
  const [quote, setQuote] = useState<{ count: number; estimate: number } | null>(null);
  const [batches, setBatches] = useState<PrepBatch[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const ids = scopes[scope]?.moduleIds ?? [];
  const key = ids.join(",");

  const refresh = useCallback(() => {
    fetch("/api/prepare")
      .then((r) => r.json())
      .then((d: { batches: PrepBatch[] }) => setBatches(d.batches))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!key) return;
    let cancelled = false;
    postJson<{ count: number; estimate: number }>("/api/prepare", { moduleIds: key.split(","), dryRun: true })
      .then((q) => {
        if (!cancelled) setQuote(q);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [key, batches]);

  const pending = batches.filter((b) => b.status === "en_cours");

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    // Tant qu'un lot est en cours, on vérifie toutes les minutes (un seul appel léger à l'API).
    if (!pending.length) return;
    const t = setInterval(refresh, 60_000);
    return () => clearInterval(t);
  }, [pending.length, refresh]);

  if (settings?.provider === "ollama") return null;

  async function launch() {
    setBusy(true);
    setError("");
    try {
      await postJson("/api/prepare", { moduleIds: ids });
      notify("Préparation lancée", "info");
      refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const last = [...batches].reverse().find((b) => b.status === "termine");

  return (
    <section className="border-y border-border py-6">
      <SectionTitle>Préparer à l&apos;avance</SectionTitle>
      <p className="max-w-2xl text-sm leading-relaxed text-muted">
        Génère en une fois les leçons et les quiz des prochains modules, au tarif de l&apos;API Batch : <span className="text-text">50 % moins cher</span>, et
        plus aucune attente pendant l&apos;étude. Résultats en général en moins d&apos;une heure.
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
        <div className="flex gap-4 text-sm" role="radiogroup" aria-label="Modules à préparer">
          {scopes.map((s, i) => (
            <button
              key={s.label}
              role="radio"
              aria-checked={scope === i}
              onClick={() => setScope(i)}
              className={scope === i ? "font-medium text-text" : "text-muted hover:text-text"}
            >
              {s.label}
            </button>
          ))}
        </div>
        <button onClick={launch} disabled={busy || !quote?.count} className={`${btn.primary} sm:ml-auto`}>
          {busy
            ? "Envoi…"
            : quote?.count
              ? `Préparer ${quote.count} élément(s) · ≈ ${formatUsd(quote.estimate)}`
              : "Tout est déjà prêt"}
        </button>
      </div>
      {error && <p className="mt-3 text-sm text-danger">{error}</p>}
      {pending.map((b) => (
        <p key={b.id} className="mt-4 flex items-center gap-2 text-xs text-muted">
          <span className="size-1.5 animate-pulse rounded-full bg-accent" />
          {b.items.length} élément(s) en préparation depuis le {new Date(b.createdAt).toLocaleString("fr-FR", { hour: "2-digit", minute: "2-digit", day: "numeric", month: "short" })}. Tu
          peux continuer ou fermer l&apos;application.
        </p>
      ))}
      {last && !pending.length && (
        <p className="mt-4 text-xs text-muted">
          Dernière préparation : {last.items.filter((i) => i.result === "ok").length}/{last.items.length} prêts
          {last.cost !== undefined && ` · ${formatUsd(last.cost)}`}
        </p>
      )}
    </section>
  );
}
