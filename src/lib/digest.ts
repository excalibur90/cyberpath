import { labsForModule } from "@/data/labs";
import { findModule } from "@/data/tracks";
import type { Goal, VeilleFeed, VeilleItem } from "./types";

const DAY = 86_400_000;
const CATEGORY_WEIGHT = { alerte: 60, vuln: 25, reglementaire: 20, recherche: 15, actu: 10 } as const;

// Modules qui correspondent à presque tous les articles : ils n'indiquent pas une tendance.
const GENERIC = new Set(["fd-menaces", "fd-veille"]);

/**
 * Priorité d'un article (0 à 100), calculée sans IA : gravité de la catégorie, exploitation confirmée,
 * lien avec ton objectif et fraîcheur (une alerte d'il y a un mois compte moins qu'un avis d'hier).
 */
export function priority(item: VeilleItem, goal?: Goal, now?: number) {
  let p = CATEGORY_WEIGHT[item.category];
  if (item.exploited?.length) p += 35;
  if (item.ransomware) p += 10;
  if (goal && goal !== "explorer" && item.tracks.includes(goal)) p += 15;
  if (item.modules.length) p += 5;
  if (now) {
    const age = (now - Date.parse(item.date)) / DAY;
    p += age < 2 ? 10 : age < 7 ? 0 : age < 21 ? -15 : -35;
  }
  return Math.max(0, Math.min(100, p));
}

export interface Digest {
  week: VeilleItem[];
  top: VeilleItem[];
  trends: { moduleId: string; title: string; count: number }[];
  kevCount: number;
  kevVendors: { vendor: string; count: number }[];
  ransomwareKev: number;
  action: { title: string; href: string; detail: string } | null;
}

/** Brief de la semaine, entièrement calculé à partir des flux : rien n'est généré par une IA. */
export function buildDigest(feed: VeilleFeed, goal: Goal | undefined, now: number): Digest {
  const since = now - 7 * DAY;
  const week = feed.items.filter((i) => Date.parse(i.date) >= since);
  const top = [...week].sort((a, b) => priority(b, goal, now) - priority(a, goal, now) || b.date.localeCompare(a.date)).slice(0, 5);

  const counts: Record<string, number> = {};
  for (const i of week) for (const m of i.modules) if (!GENERIC.has(m)) counts[m] = (counts[m] ?? 0) + 1;
  const trends = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([moduleId, count]) => ({ moduleId, title: findModule(moduleId)?.module.title ?? moduleId, count }));

  const kevWeek = feed.kev.filter((k) => Date.parse(k.dateAdded) >= since);
  const vendors: Record<string, number> = {};
  for (const k of kevWeek) vendors[k.vendor] = (vendors[k.vendor] ?? 0) + 1;

  // Action de la semaine : un lab (ou l'exercice du module) sur le sujet le plus présent dans l'actualité.
  let action: Digest["action"] = null;
  const first = trends.find((t) => findModule(t.moduleId));
  if (first) {
    const found = findModule(first.moduleId)!;
    const lab = labsForModule(first.moduleId)[0];
    action = lab
      ? { title: lab.title, href: `/labs/${lab.id}`, detail: `Lab de ${lab.minutes} min sur le sujet le plus présent cette semaine (${first.count} articles).` }
      : {
          title: found.module.title,
          href: `/parcours/${found.track.id}/${found.module.id}?etape=3`,
          detail: `Exercice pratique du module le plus présent dans l'actualité (${first.count} articles).`,
        };
  }

  return {
    week,
    top,
    trends,
    kevCount: kevWeek.length,
    kevVendors: Object.entries(vendors)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([vendor, count]) => ({ vendor, count })),
    ransomwareKev: kevWeek.filter((k) => k.ransomware).length,
    action,
  };
}
