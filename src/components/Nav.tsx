"use client";

import { Award, House, Layers, Newspaper, Search, Settings, SquareStack } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useProgress } from "@/components/ProgressProvider";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Kbd } from "@/components/ui";
import { dueCardIds } from "@/lib/learning";

/** Cinq entrées seulement : ce qu'on fait au quotidien. Le reste est accessible depuis ces pages ou par Ctrl+K. */
const LINKS = [
  { href: "/", label: "Aujourd'hui", short: "Accueil", icon: House, match: ["/", "/bienvenue"] },
  { href: "/parcours", label: "Parcours", short: "Parcours", icon: Layers, match: ["/parcours", "/plan", "/labs", "/diagnostic"] },
  { href: "/revision", label: "Révision", short: "Révision", icon: SquareStack, match: ["/revision"] },
  { href: "/veille", label: "Veille", short: "Veille", icon: Newspaper, match: ["/veille"] },
  { href: "/certifications", label: "Certifications", short: "Certifs", icon: Award, match: ["/certifications"] },
];

export function Nav() {
  const pathname = usePathname();
  const { progress, loaded, loadedAt } = useProgress();
  const isActive = (match: string[]) => match.some((m) => (m === "/" ? pathname === "/" : pathname.startsWith(m)));
  const due = loaded ? dueCardIds(progress, loadedAt).length : 0;

  return (
    <>
      {/* Ordinateur : barre latérale. Mobile : barre du haut réduite au logo et aux réglages. */}
      <nav className="sticky top-0 z-20 border-b border-border bg-bg/90 pt-[env(safe-area-inset-top)] backdrop-blur md:flex md:h-screen md:w-56 md:shrink-0 md:flex-col md:border-b-0 md:border-r md:bg-bg md:pt-0">
        <div className="flex items-center justify-between px-5 py-3 md:px-6 md:pt-8">
          <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <Logo />
            CyberPath
          </Link>
          <div className="flex items-center gap-1 md:hidden">
            <button onClick={() => window.dispatchEvent(new Event("open-palette"))} className="grid size-8 place-items-center rounded-md text-muted hover:text-text" aria-label="Rechercher">
              <Search size={18} />
            </button>
            <Link href="/parametres" className="grid size-8 place-items-center rounded-md text-muted hover:text-text" aria-label="Paramètres">
              <Settings size={18} />
            </Link>
            <ThemeToggle />
          </div>
        </div>

        <ul className="hidden md:mt-8 md:flex md:flex-col md:gap-0.5 md:px-3">
          {LINKS.map((l) => {
            const active = isActive(l.match);
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                    active ? "bg-surface-2 font-medium text-text" : "text-muted hover:bg-surface-2/60 hover:text-text"
                  }`}
                >
                  <l.icon size={17} strokeWidth={active ? 2.1 : 1.75} className={active ? "text-accent" : ""} />
                  <span className="flex-1">{l.label}</span>
                  {l.href === "/revision" && due > 0 && (
                    <span className="rounded-full bg-accent px-1.5 text-[11px] font-medium tabular-nums text-accent-fg">{due}</span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mx-6 mb-8 mt-auto hidden flex-col gap-3 text-sm md:flex">
          <button onClick={() => window.dispatchEvent(new Event("open-palette"))} className="flex items-center justify-between text-muted hover:text-text">
            <span className="flex items-center gap-2">
              <Search size={15} /> Rechercher
            </span>
            <Kbd>Ctrl K</Kbd>
          </button>
          <div className="flex items-center justify-between">
            <Link
              href="/parametres"
              className={`flex items-center gap-2 ${pathname.startsWith("/parametres") ? "font-medium text-text" : "text-muted hover:text-text"}`}
            >
              <Settings size={15} /> Paramètres
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </nav>

      {/* Mobile : barre d'onglets en bas, à portée de pouce, au-dessus de la barre d'accueil de l'iPhone. */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden" aria-label="Navigation principale">
        <ul className="grid grid-cols-5">
          {LINKS.map((l) => {
            const active = isActive(l.match);
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={`relative flex flex-col items-center gap-0.5 pb-1.5 pt-2 text-[10.5px] ${active ? "font-medium text-text" : "text-muted"}`}
                >
                  <l.icon size={21} strokeWidth={active ? 2.1 : 1.6} className={active ? "text-accent" : ""} />
                  {l.short}
                  {l.href === "/revision" && due > 0 && (
                    <span className="absolute right-[22%] top-1 min-w-4 rounded-full bg-accent px-1 text-center text-[9.5px] font-medium leading-4 text-accent-fg">
                      {due}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}

/** Logo : un bouclier stylisé, à la couleur d'accent. */
function Logo() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden>
      <path d="M12 2.5 4 5.5v6c0 5 3.4 8.6 8 10 4.6-1.4 8-5 8-10v-6l-8-3Z" fill="var(--accent)" />
      <path d="m8.5 12 2.5 2.5 4.5-5" fill="none" stroke="var(--accent-fg)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
