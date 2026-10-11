"use client";

import { useCallback, useEffect, useState } from "react";
import { postJson } from "@/lib/client";
import type { Bank } from "@/lib/types";

/** Banque de questions et de cartes d'un module, partagée par le quiz et la révision. */
export function useBank(moduleId: string) {
  const [bank, setBank] = useState<Bank | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [preparing, setPreparing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/bank?moduleId=${encodeURIComponent(moduleId)}`)
      .then((r) => r.json())
      .then((d: { bank: Bank | null; preparing?: boolean }) => {
        if (cancelled) return;
        setBank(d.bank);
        setPreparing(Boolean(d.preparing));
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [moduleId]);

  const generate = useCallback(
    async (extend = false) => {
      setGenerating(true);
      setError("");
      try {
        const { bank } = await postJson<{ bank: Bank }>("/api/bank", { moduleId, extend });
        setBank(bank);
        return bank;
      } catch (e) {
        setError((e as Error).message);
        return null;
      } finally {
        setGenerating(false);
      }
    },
    [moduleId],
  );

  return { bank, loading, generating, error, generate, preparing };
}
