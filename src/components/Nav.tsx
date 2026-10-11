"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useProgress } from "@/components/ProgressProvider";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Kbd } from "@/components/ui";
import { dueCardIds, rankFor, streak } from "@/lib/learning";

const LINKS = [
  { href: "/", label: "Accueil" },
  { href: "/plan", label: "Plan" },
  { href: "/parcours", label: "Parcours" },
  { href: "/revision", label: "Révision" },
  { href: "/veille", label: "Veille" },
  { href: "/certifications", label: "Certifications" },
  { href: "/diagnostic", label: "Positionnement" },
  { href: "/parametres", label: "Paramètres" },
];

export function Nav() {
  const pathname = usePathname();
  const { progress, loaded, loadedAt } = useProgress();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const rank = rankFor(progress.xp);
  const days = loaded ? streak(progress.activity, loadedAt) : 0;
  const due = loaded ? dueCardIds(progress, loadedAt).length : 0;

  return (
    <nav className="sticky top-0 z-20 border-b border-border bg-bg md:flex md:h-screen md:w-56 md:shrink-0 md:flex-col md:border-b-0 md:border-r">
      <div className="flex items-center justify-between px-4 pt-3 md:px-6 md:pt-8">
        <Link href="/" className="font-semibold tracking-tight">
          CyberPath<span className="text-accent">.</span>
        </Link>
        <ThemeToggle />
      </div>

      <button
        onClick={() => window.dispatchEvent(new Event("open-palette"))}
        className="mx-6 mt-6 hidden items-center justify-between text-sm text-muted hover:text-text md:flex"
      >
        Rechercher <Kbd>Ctrl K</Kbd>
      </button>

      <ul className="no-scrollbar flex gap-1 overflow-x-auto px-2 py-2 md:mt-6 md:flex-col md:gap-0.5 md:px-3 md:py-0">
        {LINKS.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className={`flex items-center justify-between gap-2 whitespace-nowrap rounded-md px-3 py-1.5 text-sm transition-colors ${
                isActive(l.href) ? "bg-surface-2 font-medium text-text" : "text-muted hover:text-text"
              }`}
            >
              {l.label}
              {l.href === "/revision" && due > 0 && <span className="text-xs tabular-nums text-accent">{due}</span>}
            </Link>
          </li>
        ))}
      </ul>

      {loaded && (
        <div className="mx-6 mb-8 mt-auto hidden md:block">
          <div className="flex items-baseline justify-between text-sm">
            <span className="font-medium">{rank.label}</span>
            <span className="text-xs tabular-nums text-muted" title="Jours d'activité consécutifs">
              {days} j
            </span>
          </div>
          <div className="mt-2 h-0.5 overflow-hidden rounded-full bg-surface-2">
            <div className="h-full bg-accent" style={{ width: `${rank.progress * 100}%` }} />
          </div>
          <p className="mt-1.5 text-xs tabular-nums text-muted">{progress.xp} XP</p>
        </div>
      )}
    </nav>
  );
}
