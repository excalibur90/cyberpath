"use client";

import { useSyncExternalStore } from "react";

type Theme = "light" | "dark" | "system";
const ORDER: Theme[] = ["system", "light", "dark"];
const LABEL: Record<Theme, string> = { system: "Thème : système", light: "Thème : clair", dark: "Thème : sombre" };
const ICON: Record<Theme, string> = { system: "◐", light: "☀", dark: "☾" };

/** Script exécuté avant le premier rendu pour éviter un flash de thème. */
export const THEME_SCRIPT = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

function read(): Theme {
  const t = document.documentElement.dataset.theme;
  return t === "light" || t === "dark" ? t : "system";
}

const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, read, () => "system" as Theme);

  function next() {
    const t = ORDER[(ORDER.indexOf(theme) + 1) % ORDER.length];
    if (t === "system") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = t;
    try {
      if (t === "system") localStorage.removeItem("theme");
      else localStorage.setItem("theme", t);
    } catch {}
    listeners.forEach((l) => l());
  }

  return (
    <button onClick={next} title={LABEL[theme]} aria-label={LABEL[theme]} className="grid size-7 place-items-center rounded-md text-sm text-muted hover:text-text">
      <span aria-hidden>{ICON[theme]}</span>
    </button>
  );
}
