"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { newlyEarned } from "@/data/badges";
import { addXp } from "@/lib/learning";
import type { ModuleProgress, Progress, Settings } from "@/lib/types";

export interface Toast {
  id: number;
  text: string;
  tone: "xp" | "badge" | "info" | "error";
}

interface Ctx {
  progress: Progress;
  loaded: boolean;
  /** Horodatage du chargement, pour les calculs de dates sans appel impur pendant le rendu. */
  loadedAt: number;
  update: (fn: (p: Progress) => Progress) => void;
  updateModule: (moduleId: string, fn: (m: ModuleProgress) => ModuleProgress) => void;
  /** Ajoute des XP (avec notification) en plus d'une éventuelle modification. */
  award: (xp: number, label: string, fn?: (p: Progress) => Progress) => void;
  settings: Settings | null;
  saveSettings: (s: Settings) => Promise<boolean>;
  toasts: Toast[];
  notify: (text: string, tone?: Toast["tone"]) => void;
}

const EMPTY: Progress = {
  modules: {},
  certGoals: [],
  concepts: {},
  cards: {},
  xp: 0,
  activity: {},
  badges: [],
  counters: { reviews: 0, articlesRead: 0, tutorMessages: 0, expressPassed: 0 },
  notes: {},
  veille: { read: [], saved: [] },
};

const ProgressContext = createContext<Ctx | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<Progress>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [loadedAt, setLoadedAt] = useState(0);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const current = useRef<Progress>(EMPTY);
  const saveQueue = useRef<Promise<unknown>>(Promise.resolve());
  const toastId = useRef(0);

  useEffect(() => {
    fetch("/api/progress")
      .then((r) => r.json())
      .then((p: Progress) => {
        current.current = p;
        setProgress(p);
      })
      .catch(() => {})
      .finally(() => {
        setLoadedAt(Date.now());
        setLoaded(true);
      });
    fetch("/api/settings")
      .then((r) => r.json())
      .then(setSettings)
      .catch(() => {});
  }, []);

  const notify = useCallback((text: string, tone: Toast["tone"] = "info") => {
    const id = ++toastId.current;
    setToasts((t) => [...t.slice(-3), { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), tone === "badge" ? 6000 : 3500);
  }, []);

  const update = useCallback(
    (fn: (p: Progress) => Progress) => {
      const now = Date.now();
      let next = fn(current.current);
      const earned = newlyEarned(next, now);
      if (earned.length) {
        next = { ...next, badges: [...next.badges, ...earned.map((b) => b.id)] };
        for (const b of earned) notify(`Badge débloqué : ${b.label}`, "badge");
      }
      current.current = next;
      setProgress(next);
      // Les sauvegardes sont sérialisées pour que la dernière écriture gagne toujours.
      saveQueue.current = saveQueue.current.then(() =>
        fetch("/api/progress", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(next),
        }).catch(() => notify("Impossible d'enregistrer ta progression.", "error")),
      );
    },
    [notify],
  );

  const updateModule = useCallback(
    (moduleId: string, fn: (m: ModuleProgress) => ModuleProgress) =>
      update((p) => ({
        ...p,
        modules: { ...p.modules, [moduleId]: fn(p.modules[moduleId] ?? { status: "en_cours", attempts: 0 }) },
      })),
    [update],
  );

  const award = useCallback(
    (xp: number, label: string, fn?: (p: Progress) => Progress) => {
      const now = Date.now();
      update((p) => addXp(fn ? fn(p) : p, xp, now));
      if (xp > 0) notify(`+${xp} XP · ${label}`, "xp");
    },
    [update, notify],
  );

  const saveSettings = useCallback(async (s: Settings) => {
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(s),
    });
    if (res.ok) setSettings(s);
    return res.ok;
  }, []);

  return (
    <ProgressContext.Provider
      value={{ progress, loaded, loadedAt, update, updateModule, award, settings, saveSettings, toasts, notify }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error("useProgress doit être utilisé dans ProgressProvider");
  return ctx;
}
