import "server-only";
import { createHash } from "crypto";
import { XMLParser } from "fast-xml-parser";
import { KEV_URL, MODULE_RULES, VEILLE_SOURCES, type VeilleSource } from "@/data/veille";
import { findModule } from "@/data/tracks";
import { getVeilleFeed, saveVeilleFeed } from "@/lib/store";
import type { KevItem, VeilleFeed, VeilleItem } from "@/lib/types";

const USER_AGENT = "CyberPath/2.0 (veille personnelle ; usage local)";
const FEED_TTL = 2 * 3600_000;
const MIN_REFRESH_INTERVAL = 5 * 60_000;
const MAX_AGE = 45 * 86_400_000;

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_", htmlEntities: true, textNodeName: "#text" });

function text(v: unknown): string {
  if (v == null) return "";
  if (typeof v === "string" || typeof v === "number") return String(v);
  if (Array.isArray(v)) return text(v[0]);
  if (typeof v === "object") return text((v as Record<string, unknown>)["#text"]);
  return "";
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "’", lsquo: "‘", hellip: "…" };

export function stripHtml(html: string) {
  return html
    .replace(/<(script|style|noscript|svg|iframe)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<br\s*\/?>|<\/p>|<\/li>|<\/h[1-6]>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m)
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
    .trim();
}

function tag(title: string, summary: string) {
  const haystack = `${title} ${summary}`;
  const modules = MODULE_RULES.filter((r) => r.pattern.test(haystack)).map((r) => r.moduleId).slice(0, 4);
  const tracks = [...new Set(modules.map((m) => findModule(m)?.track.id).filter(Boolean) as string[])];
  return { modules, tracks };
}

const idOf = (link: string) => createHash("sha1").update(link).digest("hex").slice(0, 16);

function parseFeed(xml: string, source: VeilleSource): VeilleItem[] {
  const doc = parser.parse(xml);
  // RSS 2.0, Atom ou RSS 1.0 (RDF).
  const raw = ([] as unknown[]).concat(doc?.rss?.channel?.item ?? doc?.feed?.entry ?? doc?.["rdf:RDF"]?.item ?? []);
  const items: VeilleItem[] = [];
  for (const r of raw as Record<string, unknown>[]) {
    let link = text(r.link);
    if (!link && Array.isArray(r.link)) {
      const alt = (r.link as Record<string, string>[]).find((l) => l["@_rel"] === "alternate") ?? (r.link as Record<string, string>[])[0];
      link = alt?.["@_href"] ?? "";
    } else if (!link && r.link && typeof r.link === "object") {
      link = (r.link as Record<string, string>)["@_href"] ?? "";
    }
    if (!/^https?:\/\//.test(link)) continue;
    const title = stripHtml(text(r.title));
    const summary = stripHtml(text(r.description ?? r.summary ?? r.content ?? r["content:encoded"])).slice(0, 600);
    const dateStr = text(r.pubDate ?? r.published ?? r.updated ?? r["dc:date"]);
    const date = new Date(dateStr);
    if (!title || Number.isNaN(date.getTime())) continue;
    items.push({
      id: idOf(link),
      source: source.id,
      sourceName: source.name,
      category: source.category,
      lang: source.lang,
      title,
      link,
      summary,
      date: date.toISOString(),
      ...tag(title, summary),
    });
  }
  return items;
}

async function fetchText(url: string, timeoutMs = 12_000) {
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT }, signal: AbortSignal.timeout(timeoutMs), redirect: "follow" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return decode(await res.arrayBuffer(), res.headers.get("content-type"));
}

/** Certains flux ne sont pas en UTF-8 (ex. ISO-8859-15) : on lit l'encodage annoncé pour garder les accents. */
function decode(buf: ArrayBuffer, contentType: string | null) {
  const head = new TextDecoder("latin1").decode(buf.slice(0, 200));
  const charset = contentType?.match(/charset=([\w-]+)/i)?.[1] ?? head.match(/encoding=["']([\w-]+)["']/i)?.[1] ?? "utf-8";
  try {
    return new TextDecoder(charset).decode(buf);
  } catch {
    return new TextDecoder("utf-8").decode(buf);
  }
}

async function fetchKev(): Promise<KevItem[]> {
  const data = JSON.parse(await fetchText(KEV_URL, 20_000)) as {
    vulnerabilities: {
      cveID: string;
      vendorProject: string;
      product: string;
      vulnerabilityName: string;
      dateAdded: string;
      dueDate: string;
      shortDescription: string;
      knownRansomwareCampaignUse: string;
    }[];
  };
  return [...data.vulnerabilities]
    .sort((a, b) => b.dateAdded.localeCompare(a.dateAdded))
    .slice(0, 40)
    .map((v) => ({
      cve: v.cveID,
      vendor: v.vendorProject,
      product: v.product,
      name: v.vulnerabilityName.trim(),
      dateAdded: v.dateAdded,
      dueDate: v.dueDate,
      description: v.shortDescription,
      ransomware: v.knownRansomwareCampaignUse === "Known",
    }));
}

let refreshing: Promise<VeilleFeed> | null = null;

async function refresh(previous: VeilleFeed | null): Promise<VeilleFeed> {
  const errors: string[] = [];
  const now = Date.now();
  const results = await Promise.all(
    VEILLE_SOURCES.map(async (s) => {
      try {
        return parseFeed(await fetchText(s.url), s)
          .filter((i) => now - Date.parse(i.date) < MAX_AGE)
          .slice(0, 40);
      } catch (e) {
        errors.push(`${s.name} : ${(e as Error).message}`);
        // On garde les anciens articles de la source plutôt que de les perdre.
        return previous?.items.filter((i) => i.source === s.id) ?? [];
      }
    }),
  );
  let kev = previous?.kev ?? [];
  try {
    kev = await fetchKev();
  } catch (e) {
    errors.push(`CISA KEV : ${(e as Error).message}`);
  }
  const seen = new Set<string>();
  const items = results
    .flat()
    .filter((i) => (seen.has(i.id) ? false : (seen.add(i.id), true)))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 400);
  const feed: VeilleFeed = { fetchedAt: new Date().toISOString(), items, kev, errors };
  await saveVeilleFeed(feed);
  return feed;
}

/** Renvoie la veille en cache et la rafraîchit si elle est périmée (ou si on le demande). */
export async function getFeed(opts: { force?: boolean; cachedOnly?: boolean } = {}): Promise<VeilleFeed> {
  const cached = await getVeilleFeed();
  if (opts.cachedOnly) return cached ?? { fetchedAt: null, items: [], kev: [], errors: [] };
  const age = cached?.fetchedAt ? Date.now() - Date.parse(cached.fetchedAt) : Infinity;
  const stale = age > FEED_TTL || (opts.force && age > MIN_REFRESH_INTERVAL);
  if (cached && !stale) return cached;
  refreshing ??= refresh(cached).finally(() => (refreshing = null));
  return refreshing;
}

/**
 * Télécharge le texte d'un article pour l'explication IA.
 * Seuls les domaines des sources configurées sont autorisés (pas de SSRF vers le réseau local).
 */
export async function fetchArticleText(item: VeilleItem): Promise<string | null> {
  const source = VEILLE_SOURCES.find((s) => s.id === item.source);
  let url: URL;
  try {
    url = new URL(item.link);
  } catch {
    return null;
  }
  if (!source) return null;
  try {
    // Les redirections sont suivies à la main pour revérifier le domaine à chaque saut.
    for (let hop = 0; hop < 4; hop++) {
      if (url.protocol !== "https:" || !source.hosts.includes(url.hostname)) return null;
      const res = await fetch(url, { headers: { "User-Agent": USER_AGENT }, signal: AbortSignal.timeout(10_000), redirect: "manual" });
      if (res.status >= 300 && res.status < 400) {
        const location = res.headers.get("location");
        if (!location) return null;
        url = new URL(location, url);
        continue;
      }
      if (!res.ok) return null;
      const html = (await res.text()).slice(0, 2_000_000);
      const article = html.match(/<article[\s\S]*?<\/article>/i)?.[0] ?? html.match(/<main[\s\S]*?<\/main>/i)?.[0] ?? html;
      const clean = stripHtml(article.replace(/<(nav|header|footer|aside|form)[\s\S]*?<\/\1>/gi, " "));
      return clean.length > 200 ? clean.slice(0, 12_000) : null;
    }
    return null;
  } catch {
    return null;
  }
}

/** Numéro de semaine ISO (clé du brief hebdomadaire). */
export function isoWeek(d = new Date()) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((t.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
  return `${t.getUTCFullYear()}-S${String(week).padStart(2, "0")}`;
}
