"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/plan", label: "Mon plan" },
  { href: "/parcours", label: "Tous les parcours" },
  { href: "/labs", label: "Labs" },
  { href: "/diagnostic", label: "Positionnement" },
];

/** Onglets partagés par les pages d'apprentissage : une seule entrée « Parcours » dans la navigation. */
export function LearnTabs() {
  const pathname = usePathname();
  return (
    <nav className="no-scrollbar mb-10 flex gap-6 overflow-x-auto border-b border-border" aria-label="Apprentissage">
      {TABS.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          className={`-mb-px shrink-0 border-b-2 pb-3 text-sm transition-colors ${
            pathname === t.href ? "border-text font-medium text-text" : "border-transparent text-muted hover:text-text"
          }`}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}

/** En-tête commun : titre « Parcours », onglets, puis une phrase d'explication facultative. */
export function LearnHeader({ intro }: { intro?: React.ReactNode }) {
  return (
    <header>
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">Parcours</h1>
      <LearnTabs />
      {intro && <p className="-mt-4 mb-10 max-w-2xl text-sm leading-relaxed text-muted">{intro}</p>}
    </header>
  );
}
