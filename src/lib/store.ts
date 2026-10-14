import "server-only";
import { promises as fs } from "fs";
import path from "path";
import type { Bank, BackupInfo, BackupStatus, Progress, Settings, UsageEntry, VeilleFeed } from "./types";

// Stockage local en fichiers JSON : l'application est mono-utilisateur et tourne sur ton poste.
const DATA_DIR = path.join(process.cwd(), "data");
const dir = (...parts: string[]) => path.join(DATA_DIR, ...parts);

export const DEFAULT_SETTINGS: Settings = {
  provider: "claude",
  preset: "equilibre",
  monthlyBudgetUsd: 10,
  ollamaUrl: "http://127.0.0.1:11434",
  ollamaModel: "qwen3:8b",
  backupDir: "",
};

export const EMPTY_PROGRESS: Progress = {
  modules: {},
  certGoals: [],
  concepts: {},
  cards: {},
  xp: 0,
  activity: {},
  notes: {},
  veille: { read: [], saved: [] },
  exams: {},
  labs: {},
};

// Les écritures sont sérialisées : deux requêtes simultanées ne peuvent pas s'écraser.
let queue: Promise<unknown> = Promise.resolve();
function locked<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn);
  queue = run.catch(() => {});
  return run;
}

async function readFile<T>(file: string): Promise<T | null> {
  try {
    return JSON.parse(await fs.readFile(file, "utf8")) as T;
  } catch {
    return null;
  }
}

async function writeFile(file: string, value: unknown) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  // Écriture atomique : fichier temporaire puis renommage.
  await fs.writeFile(`${file}.tmp`, typeof value === "string" ? value : JSON.stringify(value, null, 2), "utf8");
  await fs.rename(`${file}.tmp`, file);
}

// ───────────── Progression et paramètres ─────────────

export async function getProgress(): Promise<Progress> {
  const stored = await readFile<Partial<Progress>>(dir("progress.json"));
  const base = structuredClone(EMPTY_PROGRESS);
  // Les champs ajoutés dans les nouvelles versions reçoivent leur valeur par défaut.
  return { ...base, ...stored, veille: { ...base.veille, ...stored?.veille } };
}

async function persistProgress(p: Progress, guardLoss: boolean) {
  // Une écriture qui fait baisser la progression (réinitialisation, import) :
  // l'état précédent est d'abord mis de côté dans une copie de sécurité.
  const previous = guardLoss ? await readFile<Progress>(dir("progress.json")) : null;
  if (previous && weight(p) < weight(previous)) await writeBackup(safetyName("perte"), previous);
  await writeFile(dir("progress.json"), p);
  scheduleDailyBackup();
}

export const saveProgress = (p: Progress) => locked(() => persistProgress(p, true));

export async function getSettings(): Promise<Settings> {
  const stored = await readFile<Partial<Settings>>(dir("settings.json"));
  return { ...DEFAULT_SETTINGS, ...stored };
}

export const saveSettings = (s: Settings) => locked(() => writeFile(dir("settings.json"), s));

// ───────────── Questions supplémentaires générées par l'IA (à la demande) ─────────────
// Les identifiants de module sont validés contre le catalogue avant d'arriver ici.

export const getBank = (moduleId: string) => readFile<Bank>(dir("banks", `${moduleId}.json`));
export const saveBank = (bank: Bank) => writeFile(dir("banks", `${bank.moduleId}.json`), bank);

export async function listBanks(): Promise<Bank[]> {
  try {
    const files = (await fs.readdir(dir("banks"))).filter((f) => f.endsWith(".json"));
    return (await Promise.all(files.map((f) => readFile<Bank>(dir("banks", f))))).filter(Boolean) as Bank[];
  } catch {
    return [];
  }
}

// ───────────── Suivi des dépenses IA ─────────────

export async function getUsage(): Promise<UsageEntry[]> {
  return (await readFile<UsageEntry[]>(dir("usage.json"))) ?? [];
}

export const recordUsage = (entry: UsageEntry) =>
  locked(async () => {
    const all = await getUsage();
    all.push(entry);
    await writeFile(dir("usage.json"), all.slice(-5000));
  });

// ───────────── Sauvegardes de la progression ─────────────
// Une copie par jour (la dernière version de la journée), plus une copie de sécurité avant toute perte.
// Les copies sont écrites dans data/backups et, si un dossier est configuré, dupliquées dans ce dossier
// (OneDrive, clé USB…) pour survivre à une panne du disque.

const BACKUP_DIR = dir("backups");
const EXTERNAL_SUBDIR = "CyberPath-sauvegardes";
const KEEP = { quotidienne: 30, sécurité: 20 };
/** Noms acceptés : seuls ces fichiers peuvent être listés, restaurés ou supprimés. */
export const BACKUP_NAME = /^progression-\d{4}-\d{2}-\d{2}(-\d{6}-avant-[a-z]+)?\.json$/;

const pad = (n: number) => String(n).padStart(2, "0");
const day = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const safetyName = (reason: string, d = new Date()) =>
  `progression-${day(d)}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}-avant-${reason}.json`;
const kindOf = (name: string): BackupInfo["kind"] => (name.includes("-avant-") ? "sécurité" : "quotidienne");

/** Quantité de progression : l'XP, les cartes et les modules validés ne baissent jamais en usage normal. */
function weight(p: Partial<Progress>) {
  const validated = Object.values(p.modules ?? {}).filter((m) => m.status === "valide").length;
  return (p.xp ?? 0) + Object.keys(p.cards ?? {}).length + validated * 100;
}

const externalDir = async () => {
  const base = (await getSettings()).backupDir;
  return base ? path.join(base, EXTERNAL_SUBDIR) : null;
};

async function prune(folder: string) {
  const names = (await fs.readdir(folder).catch(() => [] as string[])).filter((n) => BACKUP_NAME.test(n)).sort().reverse();
  for (const kind of ["quotidienne", "sécurité"] as const) {
    for (const old of names.filter((n) => kindOf(n) === kind).slice(KEEP[kind])) await fs.rm(path.join(folder, old), { force: true });
  }
}

/** Écrit une copie localement puis dans le dossier externe ; une copie externe impossible ne bloque jamais la sauvegarde locale. */
async function writeBackup(name: string, p: Progress) {
  await writeFile(path.join(BACKUP_DIR, name), p);
  await prune(BACKUP_DIR);
  const external = await externalDir();
  if (!external) return;
  try {
    await writeFile(path.join(external, name), p);
    await prune(external);
  } catch (err) {
    console.error(`Sauvegarde externe impossible dans ${external} :`, err);
  }
}

// La copie du jour est réécrite au plus une fois toutes les deux minutes, après la dernière modification.
let pending: ReturnType<typeof setTimeout> | null = null;
function scheduleDailyBackup() {
  if (pending) return;
  pending = setTimeout(() => {
    pending = null;
    backupNow().catch((err) => console.error("Sauvegarde quotidienne impossible :", err));
  }, 2 * 60_000);
}

export async function backupNow() {
  await writeBackup(`progression-${day()}.json`, await getProgress());
}

/** Au premier chargement de la journée : s'il n'existe pas encore de copie du jour, la créer. */
export async function ensureDailyBackup() {
  const today = path.join(BACKUP_DIR, `progression-${day()}.json`);
  const exists = await fs
    .access(today)
    .then(() => true)
    .catch(() => false);
  if (!exists && (await readFile(dir("progress.json")))) await backupNow();
}

export async function backupStatus(): Promise<BackupStatus> {
  const names = (await fs.readdir(BACKUP_DIR).catch(() => [] as string[])).filter((n) => BACKUP_NAME.test(n));
  const items = await Promise.all(
    names.map(async (name) => {
      const s = await fs.stat(path.join(BACKUP_DIR, name));
      return { name, kind: kindOf(name), date: s.mtime.toISOString(), size: s.size };
    }),
  );
  const external = await externalDir();
  let externalReachable: boolean | null = null;
  if (external) {
    externalReachable = await fs
      .mkdir(external, { recursive: true })
      .then(() => true)
      .catch(() => false);
  }
  return {
    localDir: BACKUP_DIR,
    externalDir: external ?? "",
    externalReachable,
    items: items.sort((a, b) => b.date.localeCompare(a.date)),
  };
}

/** Restaure une sauvegarde locale, après avoir mis l'état actuel de côté. */
export async function restoreBackup(name: string) {
  if (!BACKUP_NAME.test(name)) throw new Error("Nom de sauvegarde invalide");
  const restored = await readFile<Progress>(path.join(BACKUP_DIR, name));
  if (!restored || typeof restored !== "object" || !restored.modules) throw new Error("Sauvegarde illisible");
  await locked(async () => {
    await writeBackup(safetyName("restauration"), await getProgress());
    await persistProgress({ ...structuredClone(EMPTY_PROGRESS), ...restored }, false);
  });
}

// ───────────── Veille ─────────────

export const getVeilleFeed = () => readFile<VeilleFeed>(dir("veille", "feed.json"));
export const saveVeilleFeed = (feed: VeilleFeed) => writeFile(dir("veille", "feed.json"), feed);

