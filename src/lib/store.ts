import "server-only";
import { promises as fs } from "fs";
import path from "path";
import type { Bank, Progress, Settings, UsageEntry, VeilleFeed } from "./types";

// Stockage local en fichiers JSON : l'application est mono-utilisateur et tourne sur ton poste.
const DATA_DIR = path.join(process.cwd(), "data");
const dir = (...parts: string[]) => path.join(DATA_DIR, ...parts);

export const DEFAULT_SETTINGS: Settings = {
  provider: "claude",
  preset: "equilibre",
  monthlyBudgetUsd: 10,
  ollamaUrl: "http://127.0.0.1:11434",
  ollamaModel: "qwen3:8b",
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

export const saveProgress = (p: Progress) => locked(() => writeFile(dir("progress.json"), p));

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

// ───────────── Veille ─────────────

export const getVeilleFeed = () => readFile<VeilleFeed>(dir("veille", "feed.json"));
export const saveVeilleFeed = (feed: VeilleFeed) => writeFile(dir("veille", "feed.json"), feed);

