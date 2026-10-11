"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Markdown } from "@/components/Markdown";
import { useProgress } from "@/components/ProgressProvider";
import { PageHeader, SectionTitle, btn } from "@/components/ui";
import { findModule, tracks } from "@/data/tracks";
import { CATEGORY_LABEL, VEILLE_METHOD, VEILLE_SOURCES } from "@/data/veille";
import { streamPost } from "@/lib/client";
import { XP } from "@/lib/learning";
import { costHint } from "@/lib/pricing";
import type { VeilleCategory, VeilleFeed, VeilleItem } from "@/lib/types";

type Tab = "all" | VeilleCategory | "kev" | "saved";

const TABS: { id: Tab; label: string }[] = [
  { id: "all", label: "Tout" },
  { id: "alerte", label: "Alertes" },
  { id: "kev", label: "Failles exploitées (KEV)" },
  { id: "vuln", label: "Vulnérabilités" },
  { id: "actu", label: "Actualités" },
  { id: "recherche", label: "Recherche" },
  { id: "reglementaire", label: "Réglementaire" },
  { id: "saved", label: "★ Sauvegardés" },
];

const CAT_STYLE: Record<VeilleCategory, string> = {
  alerte: "text-danger",
  vuln: "text-warning",
  actu: "text-muted",
  recherche: "text-muted",
  reglementaire: "text-muted",
};

function ago(iso: string, now: number) {
  const h = Math.round((now - Date.parse(iso)) / 3_600_000);
  if (h < 1) return "à l'instant";
  if (h < 24) return `il y a ${h} h`;
  const d = Math.round(h / 24);
  return d === 1 ? "hier" : `il y a ${d} j`;
}

export default function VeillePage() {
  const { progress, loaded, award, update, settings } = useProgress();
  const [feed, setFeed] = useState<VeilleFeed | null>(null);
  const [now, setNow] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState<Tab>("all");
  const [trackFilter, setTrackFilter] = useState<string>("all");
  const [lang, setLang] = useState<"all" | "fr">("all");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(30);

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

  const read = useMemo(() => new Set(progress.veille.read), [progress.veille.read]);
  const saved = useMemo(() => new Set(progress.veille.saved), [progress.veille.saved]);

  const items = useMemo(() => {
    if (!feed) return [];
    const q = query.toLowerCase().trim();
    return feed.items.filter(
      (i) =>
        (tab === "all" || tab === "kev" || (tab === "saved" ? saved.has(i.id) : i.category === tab)) &&
        (trackFilter === "all" || i.tracks.includes(trackFilter)) &&
        (lang === "all" || i.lang === "fr") &&
        (!unreadOnly || !read.has(i.id)) &&
        (!q || `${i.title} ${i.summary}`.toLowerCase().includes(q)),
    );
  }, [feed, tab, trackFilter, lang, unreadOnly, query, read, saved]);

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

  const goal = progress.profile?.goal;
  const unread = items.filter((i) => !read.has(i.id)).length;

  return (
    <div className="animate-fade">
      <PageHeader
        title="Veille"
        subtitle="12 sources fiables et le catalogue des failles activement exploitées, reliés à tes modules. 15 minutes par jour suffisent."
      />

      <div className="mb-10 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
        {feed?.fetchedAt && <span>Mis à jour {ago(feed.fetchedAt, now)} · {feed.items.length} articles</span>}
        <button onClick={() => load(true)} disabled={refreshing} className="text-text underline decoration-border underline-offset-4 hover:decoration-text">
          {refreshing ? "Mise à jour…" : "Rafraîchir"}
        </button>
        {feed && feed.errors.length > 0 && (
          <span className="text-warning" title={feed.errors.join("\n")}>
            {feed.errors.length} source(s) indisponible(s)
          </span>
        )}
      </div>

      <Digest provider={settings?.provider} preset={settings?.preset} />

      <div className="no-scrollbar mb-6 mt-14 flex gap-5 overflow-x-auto border-b border-border" role="tablist">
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
          <select value={trackFilter} onChange={(e) => setTrackFilter(e.target.value)} aria-label="Parcours" className="select-plain cursor-pointer py-1.5 text-muted outline-none hover:text-text">
            <option value="all">Tous les parcours</option>
            {tracks.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
                {goal === t.id ? " (ton objectif)" : ""}
              </option>
            ))}
          </select>
          <select value={lang} onChange={(e) => setLang(e.target.value as "all" | "fr")} aria-label="Langue" className="select-plain cursor-pointer py-1.5 text-muted outline-none hover:text-text">
            <option value="all">Français et anglais</option>
            <option value="fr">Français uniquement</option>
          </select>
          <label className="flex items-center gap-2 text-muted">
            <input type="checkbox" checked={unreadOnly} onChange={(e) => setUnreadOnly(e.target.checked)} className="accent-[var(--accent)]" />
            Non lus
          </label>
          <button onClick={markAllRead} className="text-muted hover:text-text">
            Tout marquer comme lu{unread ? ` (${unread})` : ""}
          </button>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher (ransomware, Fortinet, NIS2…)"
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
              isRead={loaded && read.has(i.id)}
              isSaved={saved.has(i.id)}
              onRead={() => markRead(i)}
              onSave={() => toggleSave(i)}
              hint={costHint(settings?.provider, settings?.preset, "veille")}
            />
          ))}
          {items.length === 0 && <p className="py-6 text-sm text-muted">Aucun article ne correspond à ces filtres.</p>}
          {items.length > limit && (
            <button onClick={() => setLimit(limit + 30)} className={`${btn.ghost} self-center py-4`}>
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
          <Link href="/parcours/fondamentaux/fd-veille" className="mt-5 inline-block text-sm text-text underline decoration-border underline-offset-4 hover:decoration-text">Module « Faire sa veille cyber »</Link>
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

function Article({
  item,
  now,
  isRead,
  isSaved,
  onRead,
  onSave,
  hint,
}: {
  item: VeilleItem;
  now: number;
  isRead: boolean;
  isSaved: boolean;
  onRead: () => void;
  onSave: () => void;
  hint: string;
}) {
  const [explanation, setExplanation] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const abort = useRef<AbortController | null>(null);

  useEffect(() => () => abort.current?.abort(), []);

  async function explain() {
    if (explanation !== null) return setExplanation(null);
    onRead();
    setBusy(true);
    setError("");
    try {
      const cached = await fetch(`/api/veille/explain?id=${item.id}`).then((r) => r.json());
      if (cached.markdown) {
        setExplanation(cached.markdown);
        return;
      }
      setExplanation("");
      abort.current = new AbortController();
      await streamPost("/api/veille/explain", { id: item.id }, setExplanation, abort.current.signal);
    } catch (e) {
      if ((e as Error).name !== "AbortError") setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const modules = item.modules.map((m) => findModule(m)).filter(Boolean) as NonNullable<ReturnType<typeof findModule>>[];

  return (
    <article className={`py-5 ${isRead ? "opacity-60" : ""}`}>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
        <span className={CAT_STYLE[item.category]}>{CATEGORY_LABEL[item.category]}</span>
        <span>· {item.sourceName}</span>
        <span>· {ago(item.date, now)}</span>
        {item.lang === "en" && <span>· EN</span>}
        <button onClick={onSave} className={`ml-auto text-sm ${isSaved ? "text-text" : "text-muted hover:text-text"}`} aria-pressed={isSaved} title="Sauvegarder">
          {isSaved ? "★" : "☆"}
        </button>
      </div>
      <a href={item.link} target="_blank" rel="noopener noreferrer" onClick={onRead} className="mt-1.5 block font-medium leading-snug hover:text-accent">
        {item.title}
      </a>
      {item.summary && <p className="mt-1 line-clamp-2 text-sm text-muted">{item.summary}</p>}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
        {modules.map(({ track, module }) => (
          <Link key={module.id} href={`/parcours/${track.id}/${module.id}`} className="text-muted hover:text-text">
            {module.title}
          </Link>
        ))}
        <button onClick={explain} disabled={busy} className="ml-auto text-text underline decoration-border underline-offset-4 hover:decoration-text">
          {explanation !== null && !busy ? "Masquer l'explication" : busy ? "Analyse…" : `Explique-moi · ${hint}`}
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-danger">{error}</p>}
      {explanation !== null && explanation !== "" && (
        <div className="animate-fade mt-5 border-l-2 border-border pl-5 text-sm">
          <Markdown>{explanation}</Markdown>
        </div>
      )}
    </article>
  );
}

function Digest({ provider, preset }: { provider?: "claude" | "ollama"; preset?: "eco" | "equilibre" | "qualite" }) {
  const [markdown, setMarkdown] = useState<string | null>(null);
  const [week, setWeek] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(true);

  useEffect(() => {
    fetch("/api/veille/digest")
      .then((r) => r.json())
      .then((d: { markdown: string | null; week: string }) => {
        setMarkdown(d.markdown);
        setWeek(d.week);
      })
      .catch(() => {});
  }, []);

  async function generate() {
    setBusy(true);
    setError("");
    setMarkdown("");
    try {
      await streamPost("/api/veille/digest", {}, setMarkdown);
    } catch (e) {
      setError((e as Error).message);
      setMarkdown(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="border-y border-border py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-medium">Brief de la semaine {week && <span className="font-normal text-muted">· {week}</span>}</p>
          <p className="mt-1 text-sm text-muted">Les 5 informations à retenir pour ton objectif, une tendance et un exercice.</p>
        </div>
        {markdown ? (
          <button onClick={() => setOpen(!open)} className={btn.ghost}>{open ? "Replier" : "Déplier"}</button>
        ) : (
          <button onClick={generate} disabled={busy} className={btn.primary}>
            {busy ? "Rédaction…" : "Générer le brief"} {!busy && <span className="text-xs opacity-70">{costHint(provider, preset, "digest")}</span>}
          </button>
        )}
      </div>
      {error && <p className="mt-3 text-sm text-danger">{error}</p>}
      {markdown && open && (
        <div className="mt-6 text-sm">
          <Markdown>{markdown}</Markdown>
        </div>
      )}
    </section>
  );
}

function KevTable({ feed }: { feed: VeilleFeed }) {
  return (
    <div>
      <p className="mb-6 max-w-2xl text-sm leading-relaxed text-muted">
        Le catalogue KEV de la CISA liste les vulnérabilités dont l&apos;exploitation réelle est confirmée. En entreprise, ce sont celles qu&apos;on corrige
        en premier, avant même un score CVSS élevé mais théorique. Voir le module{" "}
        <Link href="/parcours/fondamentaux/fd-veille" className="text-text underline decoration-border underline-offset-4 hover:decoration-text">Faire sa veille cyber</Link>.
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
                  <a href={`https://nvd.nist.gov/vuln/detail/${k.cve}`} target="_blank" rel="noopener noreferrer" className="font-mono text-text underline decoration-border underline-offset-4 hover:decoration-text">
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
