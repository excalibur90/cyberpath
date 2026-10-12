"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useProgress } from "@/components/ProgressProvider";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Kbd } from "@/components/ui";
import { dueCardIds } from "@/lib/learning";

/** Cinq entrées seulement : ce qu'on fait au quotidien. Le reste est accessible depuis ces pages ou par Ctrl+K. */
const LINKS = [
  { href: "/", label: "Aujourd'hui", match: ["/", "/bienvenue"] },
  { href: "/parcours", label: "Parcours", match: ["/parcours", "/plan", "/labs", "/diagnostic"] },
  { href: "/revision", label: "Révision", match: ["/revision"] },
  { href: "/veille", label: "Veille", match: ["/veille"] },
  { href: "/certifications", label: "Certifications", match: ["/certifications"] },
];

export function Nav() {
  const pathname = usePathname();
  const { progress, loaded, loadedAt } = useProgress();
  const isActive = (match: string[]) => match.some((m) => (m === "/" ? pathname === "/" : pathname.startsWith(m)));
  const due = loaded ? dueCardIds(progress, loadedAt).length : 0;

  return (
    <nav className="sticky top-0 z-20 border-b border-border bg-bg md:flex md:h-screen md:w-52 md:shrink-0 md:flex-col md:border-b-0 md:border-r">
      <div className="flex items-center justify-between px-4 pt-3 md:px-6 md:pt-8">
        <Link href="/" className="font-semibold tracking-tight">
          CyberPath<span className="text-accent">.</span>
        </Link>
        <div className="flex items-center gap-1 md:hidden">
          <Link href="/parametres" className="px-2 text-sm text-muted hover:text-text" aria-label="Paramètres">
            ⚙
          </Link>
          <ThemeToggle />
        </div>
      </div>

      <ul className="no-scrollbar flex gap-1 overflow-x-auto px-2 py-2 md:mt-10 md:flex-col md:gap-0.5 md:px-3 md:py-0">
        {LINKS.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className={`flex items-center justify-between gap-2 whitespace-nowrap rounded-md px-3 py-1.5 text-sm transition-colors ${
                isActive(l.match) ? "bg-surface-2 font-medium text-text" : "text-muted hover:text-text"
              }`}
            >
              {l.label}
              {l.href === "/revision" && due > 0 && <span className="text-xs tabular-nums text-accent">{due}</span>}
            </Link>
          </li>
        ))}
      </ul>

      <div className="mx-6 mb-8 mt-auto hidden flex-col gap-3 text-sm md:flex">
        <button onClick={() => window.dispatchEvent(new Event("open-palette"))} className="flex items-center justify-between text-muted hover:text-text">
          Rechercher <Kbd>Ctrl K</Kbd>
        </button>
        <div className="flex items-center justify-between">
          <Link href="/parametres" className={pathname.startsWith("/parametres") ? "font-medium text-text" : "text-muted hover:text-text"}>
            Paramètres
          </Link>
          <ThemeToggle />
        </div>
      </div>
    </nav>
  );
}
