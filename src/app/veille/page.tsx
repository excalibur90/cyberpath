"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useProgress } from "@/components/ProgressProvider";
import { PageHeader, SectionTitle } from "@/components/ui";
import { CATEGORY_WHY, MODULE_REFLEX } from "@/data/reflexes";
import { findModule, tracks } from "@/data/tracks";
import { CATEGORY_LABEL, VEILLE_METHOD, VEILLE_SOURCES } from "@/data/veille";
import { buildDigest, priority } from "@/lib/digest";
import { XP } from "@/lib/learning";
import type { Goal, VeilleCategory, VeilleFeed, VeilleItem } from "@/lib/types";

type Tab = "all" | VeilleCategory | "kev" | "saved";

const TABS: { id: Tab; label: string }[] = [
  { id: "all", label: "Tout" },
  { id: "alerte", label: "Alertes" },
  { id: "kev", label: "Failles exploitées" },
  { id: "vuln", label: "Vulnérabilités" },
  { id: "actu", label: "Actualités" },
  { id: "recherche", label: "Recherche" },
  { id: "reglementaire", label: "Réglementaire" },
  { id: "saved", label: "Sauvegardés" },
];

const CAT_STYLE: Record<VeilleCategory, string> = {
  alerte: "text-danger",
  vuln: "text-warning",
  actu: "text-muted",
  recherche: "text-accent",
  reglementaire: "text-muted",
};

const link = "text-text underline decoration-border underline-offset-4 hover:decoration-text";
const select = "select-plain cursor-pointer py-1.5 text-muted outline-none hover:text-text";

function ago(iso: string, now: number) {
  const h = Math.round((now - Date.parse(iso)) / 3_600_000);
  if (h < 1) return "à l'instant";
  if (h < 24) return `il y a ${h} h`;
  const d = Math.round(h / 24);
  return d === 1 ? "hier" : `il y a ${d} j`;
}

export default function VeillePage() {
  const { progress, loaded, award, update } = useProgress();
  const [feed, setFeed] = useState<VeilleFeed | null>(null);
  const [now, setNow] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState<Tab>("all");
  const [trackFilter, setTrackFilter] = useState<string>("all");
  const [lang, setLang] = useState<"all" | "fr">("all");
  const [sort, setSort] = useState<"priority" | "date">("priority");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(30);
  // Date de la visite précédente, figée au chargement pour signaler les nouveautés.
  const [lastVisit, setLastVisit] = useState<string | null>(null);

  function load(refresh: boolean) {
    setRefreshing(true);
    fetch(`/api/veille${refresh ? "?refresh=1" : ""}`)
      .then((r) => r.json())
      .then((f: VeilleFeed) => {
        setFeed(f);
        setNow(Date.now());
      })
      .catch(() => {})
      .finally(() => setRefreshing(false));
  }

  useEffect(() => {
    // Chargement initial depuis le serveur (qui rafraîchit les flux s'ils datent de plus de 2 h).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load(false);
  }, []);

  useEffect(() => {
    if (!loaded || lastVisit !== null) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLastVisit(progress.veille.lastVisit ?? "");
    update((p) => ({ ...p, veille: { ...p.veille, lastVisit: new Date().toISOString() } }));
  }, [loaded, lastVisit, progress.veille.lastVisit, update]);

  const read = useMemo(() => new Set(progress.veille.read), [progress.veille.read]);
  const saved = useMemo(() => new Set(progress.veille.saved), [progress.veille.saved]);
  const goal = progress.profile?.goal;

  const items = useMemo(() => {
    if (!feed) return [];
    const q = query.toLowerCase().trim();
    const list = feed.items.filter(
      (i) =>
        (tab === "all" || tab === "kev" || (tab === "saved" ? saved.has(i.id) : i.category === tab)) &&
        (trackFilter === "all" || i.tracks.includes(trackFilter)) &&
        (lang === "all" || i.lang === "fr") &&
        (!unreadOnly || !read.has(i.id)) &&
        (!q || `${i.title} ${i.summary} ${(i.cves ?? []).join(" ")}`.toLowerCase().includes(q)),
    );
    return sort === "priority" ? [...list].sort((a, b) => priority(b, goal, now) - priority(a, goal, now) || b.date.localeCompare(a.date)) : list;
  }, [feed, tab, trackFilter, lang, unreadOnly, query, read, saved, sort, goal, now]);

  const digest = useMemo(() => (feed && now ? buildDigest(feed, goal, now) : null), [feed, goal, now]);
  const newCount = feed && lastVisit ? feed.items.filter((i) => i.date > lastVisit).length : 0;
  const unread = items.filter((i) => !read.has(i.id)).length;

  function markRead(item: VeilleItem) {
    if (read.has(item.id)) return;
    award(XP.articleRead, "article de veille", (p) => ({
      ...p,
      veille: { ...p.veille, read: [...p.veille.read, item.id].slice(-2000) },
    }));
  }

  // Marque d'un coup comme lus les articles affichés (sans XP : ils n'ont pas été lus).
  function markAllRead() {
    const ids = items.filter((i) => !read.has(i.id)).map((i) => i.id);
    if (!ids.length) return;
    update((p) => ({ ...p, veille: { ...p.veille, read: [...p.veille.read, ...ids].slice(-2000) } }));
  }

  function toggleSave(item: VeilleItem) {
    update((p) => ({
      ...p,
      veille: {
        ...p.veille,
        saved: p.veille.saved.includes(item.id) ? p.veille.saved.filter((x) => x !== item.id) : [...p.veille.saved, item.id],
      },
    }));
  }

  return (
    <div className="animate-fade">
      <PageHeader
        title="Veille"
        subtitle="12 sources fiables et le catalogue des failles activement exploitées, triés et reliés à tes modules automatiquement. 15 minutes par jour suffisent."
      />

      <div className="mb-10 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
        {feed?.fetchedAt && (
          <span>
            Mis à jour {ago(feed.fetchedAt, now)} · {feed.items.length} articles
            {newCount > 0 && <span className="ml-2 text-accent">{newCount} nouveaux depuis ta dernière visite</span>}
          </span>
        )}
        <button onClick={() => load(true)} disabled={refreshing} className={link}>
          {refreshing ? "Mise à jour…" : "Rafraîchir"}
        </button>
        {feed && feed.errors.length > 0 && (
          <span className="text-warning" title={feed.errors.join("\n")}>
            {feed.errors.length} source(s) indisponible(s)
          </span>
        )}
      </div>

      {digest && <WeeklyBrief digest={digest} goal={goal} />}

      <div className="no-scrollbar mb-6 mt-16 flex gap-5 overflow-x-auto border-b border-border" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => {
              setTab(t.id);
              setLimit(30);
            }}
            className={`-mb-px whitespace-nowrap border-b-2 pb-2.5 text-sm ${tab === t.id ? "border-text font-medium text-text" : "border-transparent text-muted hover:text-text"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab !== "kev" && (
        <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <select value={sort} onChange={(e) => setSort(e.target.value as "priority" | "date")} aria-label="Tri" className={select}>
            <option value="priority">Les plus importants d&apos;abord</option>
            <option value="date">Les plus récents d&apos;abord</option>
          </select>
          <select value={trackFilter} onChange={(e) => setTrackFilter(e.target.value)} aria-label="Parcours" className={select}>
            <option value="all">Tous les parcours</option>
            {tracks.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
                {goal === t.id ? " (ton objectif)" : ""}
              </option>
            ))}
          </select>
          <select value={lang} onChange={(e) => setLang(e.target.value as "all" | "fr")} aria-label="Langue" className={select}>
            <option value="all">Français et anglais</option>
            <option value="fr">Français uniquement</option>
          </select>
          <label className="flex items-center gap-2 text-muted">
            <input type="checkbox" checked={unreadOnly} onChange={(e) => setUnreadOnly(e.target.checked)} className="accent-[var(--text)]" />
            Non lus
          </label>
          <button onClick={markAllRead} className="text-muted hover:text-text">
            Tout marquer comme lu{unread ? ` (${unread})` : ""}
          </button>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher (ransomware, Fortinet, CVE-2026…)"
            className="min-w-[200px] flex-1 border-b border-border bg-bg py-1.5 outline-none focus:border-text"
          />
        </div>
      )}

      {!feed ? (
        <p className="text-sm text-muted">Chargement des flux (quelques secondes la première fois)…</p>
      ) : tab === "kev" ? (
        <KevTable feed={feed} />
      ) : (
        <div className="flex flex-col divide-y divide-border border-y border-border">
          {items.slice(0, limit).map((i) => (
            <Article
              key={i.id}
              item={i}
              now={now}
              goal={goal}
              isNew={Boolean(lastVisit) && i.date > lastVisit!}
              isRead={loaded && read.has(i.id)}
              isSaved={saved.has(i.id)}
              onRead={() => markRead(i)}
              onSave={() => toggleSave(i)}
            />
          ))}
          {items.length === 0 && <p className="py-6 text-sm text-muted">Aucun article ne correspond à ces filtres.</p>}
          {items.length > limit && (
            <button onClick={() => setLimit(limit + 30)} className="self-center py-4 text-sm text-muted hover:text-text">
              Voir plus ({items.length - limit} restants)
            </button>
          )}
        </div>
      )}

      <section className="mt-20 grid gap-12 md:grid-cols-2">
        <div>
          <SectionTitle>Méthode</SectionTitle>
          <ul className="flex flex-col gap-4 text-sm">
            {VEILLE_METHOD.map((m) => (
              <li key={m.title}>
                <p className="font-medium">{m.title}</p>
                <p className="mt-0.5 leading-relaxed text-muted">{m.text}</p>
              </li>
            ))}
          </ul>
          <Link href="/parcours/fondamentaux/fd-veille" className={`mt-5 inline-block text-sm ${link}`}>Module « Faire sa veille cyber »</Link>
        </div>
        <div>
          <SectionTitle>Sources</SectionTitle>
          <ul className="flex flex-col gap-2 text-sm">
            {VEILLE_SOURCES.map((s) => (
              <li key={s.id}>
                <a href={s.site} target="_blank" rel="noopener noreferrer" className="hover:text-accent">{s.name}</a>
                <span className="text-muted"> · {s.lang.toUpperCase()}</span>
              </li>
            ))}
            <li>
              <a href="https://www.cisa.gov/known-exploited-vulnerabilities-catalog" target="_blank" rel="noopener noreferrer" className="hover:text-accent">
                CISA Known Exploited Vulnerabilities
              </a>
              <span className="text-muted"> · EN</span>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}

/** Brief de la semaine calculé automatiquement : priorités, tendances, failles exploitées et une action concrète. */
function WeeklyBrief({ digest, goal }: { digest: ReturnType<typeof buildDigest>; goal?: Goal }) {
  const max = Math.max(...digest.trends.map((t) => t.count), 1);
  return (
    <section className="rounded-xl border border-border p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-medium">Brief de la semaine</h2>
        <span className="text-xs text-muted">{digest.week.length} articles sur 7 jours · calculé automatiquement</span>
      </div>

      <div className="mt-6 grid gap-8 md:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="mb-3 text-xs text-muted">À lire en priorité{goal && goal !== "explorer" ? " pour ton objectif" : ""}</p>
          <ol className="flex flex-col gap-3 text-sm">
            {digest.top.map((i, n) => (
              <li key={i.id} className="flex gap-3">
                <span className="w-4 shrink-0 tabular-nums text-muted">{n + 1}</span>
                <span className="min-w-0">
                  <a href={i.link} target="_blank" rel="noopener noreferrer" className="leading-snug hover:text-accent">
                    {i.title}
                  </a>
                  <span className={`mt-0.5 block text-xs ${CAT_STYLE[i.category]}`}>
                    {CATEGORY_LABEL[i.category]}
                    {i.exploited?.length ? " · exploitation confirmée" : ""} · {i.sourceName}
                  </span>
                </span>
              </li>
            ))}
            {digest.top.length === 0 && <li className="text-muted">Rien cette semaine pour l&apos;instant.</li>}
          </ol>
        </div>

        <div className="flex flex-col gap-8">
          <div>
            <p className="mb-3 text-xs text-muted">Sujets de la semaine</p>
            <ul className="flex flex-col gap-2 text-sm">
              {digest.trends.map((t) => {
                const found = findModule(t.moduleId);
                return (
                  <li key={t.moduleId}>
                    <Link href={found ? `/parcours/${found.track.id}/${found.module.id}` : "#"} className="group block">
                      <span className="flex justify-between gap-2 text-xs">
                        <span className="truncate group-hover:text-accent">{t.title}</span>
                        <span className="tabular-nums text-muted">{t.count}</span>
                      </span>
                      <span className="mt-1 block h-1 overflow-hidden rounded-full bg-surface-2">
                        <span className="block h-full rounded-full bg-accent" style={{ width: `${(t.count / max) * 100}%` }} />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          <div>
            <p className="text-xs text-muted">Failles activement exploitées (CISA KEV)</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight">{digest.kevCount}</p>
            <p className="text-xs text-muted">
              ajoutées cette semaine{digest.ransomwareKev ? `, dont ${digest.ransomwareKev} utilisée(s) par des rançongiciels` : ""}
              {digest.kevVendors.length > 0 && ` · ${digest.kevVendors.map((v) => `${v.vendor} (${v.count})`).join(", ")}`}
            </p>
          </div>

          {digest.action && (
            <div className="border-l-2 border-accent pl-3">
              <p className="text-xs text-muted">Ton action de la semaine</p>
              <Link href={digest.action.href} className="mt-1 block text-sm font-medium hover:text-accent">
                {digest.action.title} →
              </Link>
              <p className="mt-0.5 text-xs text-muted">{digest.action.detail}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function Article({
  item,
  now,
  goal,
  isNew,
  isRead,
  isSaved,
  onRead,
  onSave,
}: {
  item: VeilleItem;
  now: number;
  goal?: Goal;
  isNew: boolean;
  isRead: boolean;
  isSaved: boolean;
  onRead: () => void;
  onSave: () => void;
}) {
  const [open, setOpen] = useState(false);
  const modules = item.modules.map((m) => findModule(m)).filter(Boolean) as NonNullable<ReturnType<typeof findModule>>[];
  const p = priority(item, goal, now);
  const reflexes = [...new Set(item.modules.flatMap((m) => MODULE_REFLEX[m] ?? []))].slice(0, 4);
  const firstModule = modules[0];

  return (
    <article className={`py-5 ${isRead ? "opacity-60" : ""}`}>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
        <span className="inline-flex gap-0.5" title={`Priorité ${p}/100`} aria-label={`Priorité ${p} sur 100`}>
          {[20, 45, 70].map((t) => (
            <span key={t} className={`h-2.5 w-1 rounded-sm ${p >= t ? (p >= 70 ? "bg-danger" : "bg-text") : "bg-surface-2"}`} />
          ))}
        </span>
        <span className={CAT_STYLE[item.category]}>{CATEGORY_LABEL[item.category]}</span>
        <span>· {item.sourceName}</span>
        <span>· {ago(item.date, now)}</span>
        {item.lang === "en" && <span>· EN</span>}
        {isNew && <span className="text-accent">· nouveau</span>}
        {item.exploited?.length ? <span className="text-danger">· exploitation confirmée</span> : null}
        <button onClick={onSave} className={`ml-auto text-sm ${isSaved ? "text-text" : "text-muted hover:text-text"}`} aria-pressed={isSaved} title="Sauvegarder">
          {isSaved ? "★" : "☆"}
        </button>
      </div>
      <a href={item.link} target="_blank" rel="noopener noreferrer" onClick={onRead} className="mt-1.5 block font-medium leading-snug hover:text-accent">
        {item.title}
      </a>
      {item.summary && <p className="mt-1 line-clamp-2 text-sm text-muted">{item.summary}</p>}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
        {modules.slice(0, 3).map(({ track, module }) => (
          <Link key={module.id} href={`/parcours/${track.id}/${module.id}`} className="text-muted hover:text-text">
            {module.title}
          </Link>
        ))}
        <button onClick={() => setOpen(!open)} className={`ml-auto ${link}`}>
          {open ? "Masquer l'analyse" : "Analyse"}
        </button>
      </div>

      {open && (
        <div className="animate-fade mt-5 grid gap-5 border-l-2 border-border pl-5 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs text-muted">Pourquoi c&apos;est important</p>
            <p className="mt-1 leading-relaxed">{CATEGORY_WHY[item.category]}</p>
            {item.cves?.length ? (
              <p className="mt-3 text-xs leading-relaxed">
                {item.cves.map((c) => (
                  <a key={c} href={`https://nvd.nist.gov/vuln/detail/${c}`} target="_blank" rel="noopener noreferrer" className={`mr-3 font-mono ${link}`}>
                    {c}
                    {item.exploited?.includes(c) ? " (KEV)" : ""}
                  </a>
                ))}
              </p>
            ) : null}
            {item.ransomware && <p className="mt-2 text-xs text-danger">Une des failles citées est utilisée par des rançongiciels.</p>}
          </div>
          <div>
            <p className="text-xs text-muted">Réflexes professionnels</p>
            {reflexes.length ? (
              <ul className="mt-1 flex list-disc flex-col gap-1 pl-4 leading-relaxed marker:text-muted">
                {reflexes.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-muted">Demande-toi : est-ce que ça me concerne, et que ferait mon équipe ?</p>
            )}
            {firstModule && (
              <Link
                href={`/parcours/${firstModule.track.id}/${firstModule.module.id}?question=${encodeURIComponent(
                  `Explique-moi cette actualité et ce que je dois en retenir : « ${item.title} » (${item.sourceName}). Résumé : ${item.summary.slice(0, 400)}`,
                )}`}
                className="mt-3 inline-block text-xs text-muted hover:text-text"
              >
                Une question sur cet article ? Le tuteur →
              </Link>
            )}
          </div>
        </div>
      )}
    </article>
  );
}

function KevTable({ feed }: { feed: VeilleFeed }) {
  return (
    <div>
      <p className="mb-6 max-w-2xl text-sm leading-relaxed text-muted">
        Le catalogue KEV de la CISA liste les vulnérabilités dont l&apos;exploitation réelle est confirmée. En entreprise, ce sont celles qu&apos;on corrige
        en premier, avant même un score CVSS élevé mais théorique. Voir le module{" "}
        <Link href="/parcours/fondamentaux/fd-veille" className={link}>Faire sa veille cyber</Link>.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs text-muted">
              <th className="py-2 pr-4 font-normal">Ajoutée le</th>
              <th className="py-2 pr-4 font-normal">CVE</th>
              <th className="py-2 pr-4 font-normal">Produit</th>
              <th className="py-2 font-normal">Description</th>
            </tr>
          </thead>
          <tbody>
            {feed.kev.map((k) => (
              <tr key={k.cve} className="border-b border-border align-top last:border-0">
                <td className="whitespace-nowrap py-3 pr-4 tabular-nums text-muted">{k.dateAdded}</td>
                <td className="whitespace-nowrap py-3 pr-4">
                  <a href={`https://nvd.nist.gov/vuln/detail/${k.cve}`} target="_blank" rel="noopener noreferrer" className={`font-mono ${link}`}>
                    {k.cve}
                  </a>
                  {k.ransomware && <span className="mt-1 block text-xs text-danger">Utilisée par des rançongiciels</span>}
                </td>
                <td className="py-3 pr-4">
                  <span className="font-medium">{k.vendor}</span> {k.product}
                </td>
                <td className="py-3 text-muted">{k.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
