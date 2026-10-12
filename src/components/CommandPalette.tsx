"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useProgress } from "@/components/ProgressProvider";
import { Kbd } from "@/components/ui";
import { certifications } from "@/data/certifications";
import { exams } from "@/data/exams";
import { labs } from "@/data/labs";
import { allModules } from "@/data/tracks";
import { dueCardIds } from "@/lib/learning";

interface Entry {
  label: string;
  hint: string;
  href: string;
  haystack: string;
}

const PAGES: Entry[] = [
  ["Aujourd'hui", "/"],
  ["Mon plan d'étude", "/plan"],
  ["Parcours", "/parcours"],
  ["Révision", "/revision"],
  ["Veille", "/veille"],
  ["Certifications", "/certifications"],
  ["Labs interactifs", "/labs"],
  ["Test de positionnement", "/diagnostic"],
  ["Paramètres et dépenses IA", "/parametres"],
].map(([label, href]) => ({ label, hint: "Page", href, haystack: label.toLowerCase() }));

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/** Recherche rapide (Ctrl+K) dans les pages, modules, notions et certifications. */
export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const { progress, loaded, loadedAt } = useProgress();

  // Actions directes, proposées en premier : reprendre le module en cours, réviser.
  const actions = useMemo<Entry[]>(() => {
    if (!loaded) return [];
    const list: Entry[] = [];
    const current = allModules
      .filter(({ module }) => progress.modules[module.id]?.status === "en_cours" && progress.modules[module.id]?.lastVisited)
      .sort((a, b) => (progress.modules[b.module.id].lastVisited ?? "").localeCompare(progress.modules[a.module.id].lastVisited ?? ""))[0];
    if (current) {
      list.push({ label: `Continuer : ${current.module.title}`, hint: "Action", href: `/parcours/${current.track.id}/${current.module.id}`, haystack: "continuer reprendre" });
    }
    const due = dueCardIds(progress, loadedAt).length;
    if (due) list.push({ label: `Réviser ${due} carte(s)`, hint: "Action", href: "/revision", haystack: "reviser revision cartes" });
    return list;
  }, [progress, loaded, loadedAt]);

  const entries = useMemo<Entry[]>(
    () => [
      ...actions,
      ...PAGES,
      ...allModules.map(({ track, module }) => ({
        label: module.title,
        hint: `Module · ${track.title}`,
        href: `/parcours/${track.id}/${module.id}`,
        haystack: norm(`${module.title} ${module.concepts.join(" ")} ${module.summary}`),
      })),
      ...labs.map((l) => ({ label: l.title, hint: "Lab", href: `/labs/${l.id}`, haystack: norm(`lab ${l.title} ${l.summary}`) })),
      ...exams.map((e) => {
        const c = certifications.find((x) => x.id === e.certId)!;
        return { label: `Examen blanc · ${c.name}`, hint: "Examen", href: `/certifications/${e.certId}/examen`, haystack: norm(`examen blanc ${c.name}`) };
      }),
      ...certifications.map((c) => ({
        label: c.name,
        hint: `Certification · ${c.priceDisplay}`,
        href: `/certifications/${c.id}`,
        haystack: norm(`${c.name} ${c.vendor}`),
      })),
    ],
    [actions],
  );

  const results = useMemo(() => {
    const words = norm(query).split(/\s+/).filter(Boolean);
    if (!words.length) return entries.slice(0, 8);
    return entries.filter((e) => words.every((w) => norm(e.haystack).includes(w))).slice(0, 10);
  }, [entries, query]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
        setQuery("");
        setActive(0);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    }
    function onOpen() {
      setOpen(true);
      setQuery("");
      setActive(0);
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-palette", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("open-palette", onOpen);
    };
  }, []);

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  if (!open) return null;

  function go(e: Entry | undefined) {
    if (!e) return;
    setOpen(false);
    router.push(e.href);
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-start bg-black/20 px-4 pt-[14vh] backdrop-blur-[2px]" onClick={() => setOpen(false)}>
      <div
        role="dialog"
        aria-label="Recherche rapide"
        className="animate-fade mx-auto w-full max-w-xl overflow-hidden rounded-lg border border-border bg-bg shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <input
          ref={input}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(a + 1, results.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            } else if (e.key === "Enter") {
              go(results[active]);
            }
          }}
          placeholder="Chercher un module, une notion (Kerberos, EBIOS…), une certification…"
          className="w-full border-b border-border bg-transparent px-4 py-3 outline-none"
        />
        <ul className="max-h-[50vh] overflow-y-auto p-2" role="listbox">
          {results.map((r, i) => (
            <li key={r.href} role="option" aria-selected={i === active}>
              <button
                onMouseEnter={() => setActive(i)}
                onClick={() => go(r)}
                className={`flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-sm ${i === active ? "bg-surface-2" : ""}`}
              >
                <span className="truncate">{r.label}</span>
                <span className="shrink-0 text-xs text-muted">{r.hint}</span>
              </button>
            </li>
          ))}
          {results.length === 0 && <li className="px-3 py-4 text-sm text-muted">Aucun résultat.</li>}
        </ul>
        <div className="flex gap-3 border-t border-border px-4 py-2 text-xs text-muted">
          <span><Kbd>↑</Kbd> <Kbd>↓</Kbd> naviguer</span>
          <span><Kbd>Entrée</Kbd> ouvrir</span>
          <span><Kbd>Échap</Kbd> fermer</span>
        </div>
      </div>
    </div>
  );
}
