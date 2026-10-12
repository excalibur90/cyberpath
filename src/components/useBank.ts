"use client";

import { useCallback, useEffect, useState } from "react";
import { postJson } from "@/lib/client";
import type { Bank } from "@/lib/types";

/** Banque du module (contenu fixe + questions générées éventuelles), partagée par le quiz et la révision. */
export function useBank(moduleId: string) {
  const [bank, setBank] = useState<Bank | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/bank?moduleId=${encodeURIComponent(moduleId)}`)
      .then((r) => r.json())
      .then((d: { bank: Bank }) => {
        if (!cancelled) setBank(d.bank);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [moduleId]);

  /** Demande des questions supplémentaires à l'IA (appel payant, à la demande). */
  const extend = useCallback(async () => {
    setGenerating(true);
    setError("");
    try {
      const { bank } = await postJson<{ bank: Bank }>("/api/bank", { moduleId });
      setBank(bank);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setGenerating(false);
    }
  }, [moduleId]);

  return { bank, loading, generating, error, extend };
}
