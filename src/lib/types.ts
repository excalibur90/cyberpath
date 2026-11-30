import type { Dataset } from "./minispl";

export type Level = "debutant" | "intermediaire" | "avance";

export const LEVEL_LABEL: Record<Level, string> = {
  debutant: "Débutant",
  intermediaire: "Intermédiaire",
  avance: "Avancé",
};

export const LEVEL_RANK: Record<Level, number> = { debutant: 0, intermediaire: 1, avance: 2 };

export interface Resource {
  label: string;
  url: string;
  kind: "cours" | "lab" | "doc" | "video";
  free: boolean;
}

export interface Module {
  id: string;
  title: string;
  level: Level;
  hours: number;
  summary: string;
  objectives: string[];
  concepts: string[];
  /** Exercice pratique conseillé, à faire hors de l'app (lab, VM, plateforme). */
  practice: string;
  resources: Resource[];
}

export interface CertStep {
  title: string;
  note: string;
  certIds: string[];
}

export interface Track {
  id: string;
  title: string;
  tagline: string;
  description: string;
  jobs: string[];
  /** Parcours conseillé avant celui-ci (en plus des fondamentaux). */
  prerequisite?: string;
  /** Spécialité complémentaire : hors du plan, du test de positionnement et des totaux, sauf si c'est l'objectif choisi. */
  optional?: boolean;
  modules: Module[];
  certPath: CertStep[];
}

export type CertLevel = "entree" | "intermediaire" | "avance" | "expert";

export const CERT_LEVEL_LABEL: Record<CertLevel, string> = {
  entree: "Entrée",
  intermediaire: "Intermédiaire",
  avance: "Avancé",
  expert: "Expert",
};

export type ExamFormat = "qcm" | "pratique" | "mixte" | "attestation";

export const EXAM_FORMAT_LABEL: Record<ExamFormat, string> = {
  qcm: "QCM",
  pratique: "Pratique (lab)",
  mixte: "QCM + mises en situation",
  attestation: "Attestation de formation",
};

export interface Certification {
  id: string;
  name: string;
  vendor: string;
  tracks: string[];
  level: CertLevel;
  format: ExamFormat;
  /** Prix indicatif en USD pour le tri et le filtre budget (examen seul ou pack le moins cher). */
  priceUsd: number;
  priceDisplay: string;
  priceNote: string;
  exam: string;
  prerequisites: string;
  renewal: string;
  prepWeeks: string;
  /** Appréciations indicatives de 1 à 5. */
  recognitionFr: number;
  recognitionIntl: number;
  handsOn: number;
  difficulty: number;
  /** Présence dans les offres d'emploi, tous pays confondus (1 à 5, appréciation indicative). */
  demand: number;
  why: string;
  forWhom: string;
  pros: string[];
  cons: string[];
  url: string;
  status?: string;
}

export interface Comparison {
  id: string;
  title: string;
  certIds: string[];
  question: string;
  analysis: string[];
  verdict: string;
}

// ───────────── Progression de l'apprenant ─────────────

export interface ModuleProgress {
  status: "en_cours" | "valide";
  attempts: number;
  bestScore?: number;
  lastScore?: number;
  validatedAt?: string;
  validatedBy?: "quiz" | "express";
  lastVisited?: string;
  weakConcepts?: string[];
  lessonRead?: boolean;
  tutorTurns?: number;
  practiceDone?: boolean;
  /** Notions que l'apprenant sait expliquer avec ses mots (étape « Comprendre » sans IA). */
  explained?: string[];
  /** Questions de la banque déjà posées, pour varier les quiz. */
  seenQuestions?: string[];
}

export interface ConceptMastery {
  /** 0 à 100. */
  mastery: number;
  seen: number;
  last: string;
}

/** État de révision espacée d'une carte (système de Leitner). */
export interface CardState {
  box: number;
  due: string;
  reviews: number;
  lapses: number;
}

export type Goal = "soc" | "grc" | "cloud" | "appsec" | "explorer";

/** Situation de l'apprenant : sert à adapter les explications du tuteur et les conseils de certification. */
export type StudyLevel = "licence" | "master" | "reconversion" | "pro";

export const STUDY_LEVEL_LABEL: Record<StudyLevel, string> = {
  licence: "Licence, BUT ou BTS",
  master: "Master ou école d'ingénieur",
  reconversion: "Reconversion ou autodidacte",
  pro: "Déjà en poste dans l'informatique",
};

export interface Profile {
  firstName?: string;
  goal: Goal;
  studyLevel?: StudyLevel;
  hoursPerWeek: number;
  certBudgetEur: number;
  startedAt: string;
}

export interface Progress {
  modules: Record<string, ModuleProgress>;
  diagnostic?: { date: string; scores: Record<string, number>; levels?: Record<string, Level> };
  certGoals: string[];
  profile?: Profile;
  /** Clé : `${moduleId}::${notion}`. */
  concepts: Record<string, ConceptMastery>;
  /** Clé : identifiant de carte. */
  cards: Record<string, CardState>;
  xp: number;
  /** XP gagnés par jour (clé AAAA-MM-JJ, heure locale). */
  activity: Record<string, number>;
  notes: Record<string, string>;
  veille: { read: string[]; saved: string[]; lastVisit?: string };
  /** Historique des examens blancs, par certification. */
  exams: Record<string, ExamAttempt[]>;
  /** Labs interactifs, par identifiant. */
  labs: Record<string, LabProgress>;
}

// ───────────── Examens blancs ─────────────

/** Question fixe (rédigée à la main) : sert aux examens blancs et enrichit les quiz de module. */
export interface StaticQuestion {
  id: string;
  moduleId: string;
  concept: string;
  /** 1 = bases, 2 = application, 3 = avancé. */
  level: number;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface ExamDomain {
  name: string;
  /** Poids indicatif dans l'examen officiel, en %. */
  weight: number;
  modules: string[];
}

export interface ExamDef {
  certId: string;
  officialQuestions: number;
  officialMinutes: number;
  /** Seuil de réussite indicatif, en %. */
  passPercent: number;
  domains: ExamDomain[];
}

export interface ExamQuestion {
  id: string;
  moduleId: string;
  concept: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface ExamAttempt {
  date: string;
  format: "court" | "complet";
  correct: number;
  total: number;
  score: number;
  passed: boolean;
  durationSec: number;
  perDomain: { name: string; correct: number; total: number }[];
}

// ───────────── Labs interactifs ─────────────

export interface LabTask {
  id: string;
  prompt: string;
  type: "text" | "number" | "choice" | "multi" | "query";
  options?: string[];
  /** Texte : réponses acceptées. Nombre : [valeur]. Choix : [index]. Multiple : index attendus. Requête : [requête de référence]. */
  answers: (string | number)[];
  /** Requête : la colonne et les valeurs que le résultat doit contenir. */
  check?: { column: string; values: (string | number)[] };
  tolerance?: number;
  placeholder?: string;
  hints: string[];
  explanation: string;
}

export interface Lab {
  id: string;
  title: string;
  moduleId: string;
  level: Level;
  minutes: number;
  summary: string;
  context: string;
  artifact: { title: string; content: string };
  /** Journaux interrogeables par les tâches de type « requête ». */
  dataset?: Dataset;
  tasks: LabTask[];
  /** Exercice régénérable à l'infini (nouvelles valeurs à chaque série). */
  generated?: boolean;
}

export interface LabProgress {
  attempts: number;
  best: number;
  completedAt?: string;
}

// ───────────── IA ─────────────

export type Provider = "claude" | "ollama";
export type Preset = "eco" | "equilibre" | "qualite";
export type Effort = "low" | "medium" | "high";
export type AITask = "tutor" | "grade" | "advisor" | "bank";
/** Ce qui peut coûter : les usages de l'IA, plus le test de connexion des paramètres. */
export type UsageTask = AITask | "test";

export interface Settings {
  provider: Provider;
  preset: Preset;
  monthlyBudgetUsd: number;
  ollamaUrl: string;
  ollamaModel: string;
  /** Dossier où copier aussi les sauvegardes (OneDrive, clé USB…) ; vide = sauvegardes locales seulement. */
  backupDir: string;
}

export interface BackupInfo {
  name: string;
  kind: "quotidienne" | "sécurité";
  /** Date d'écriture (ISO). */
  date: string;
  size: number;
}

export interface BackupStatus {
  localDir: string;
  externalDir: string;
  /** null : pas de dossier externe ; false : dossier configuré mais injoignable. */
  externalReachable: boolean | null;
  items: BackupInfo[];
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface BankQuestion {
  id: string;
  /** 1 = débutant, 2 = intermédiaire, 3 = avancé. */
  level: number;
  concept: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface OpenQuestion {
  id: string;
  question: string;
  expectedPoints: string[];
}

export interface Flashcard {
  id: string;
  concept: string;
  front: string;
  back: string;
}

/** Banque de questions et de cartes d'un module : générée une fois, réutilisée gratuitement. */
export interface Bank {
  moduleId: string;
  generatedAt: string;
  questions: BankQuestion[];
  open: OpenQuestion[];
  cards: Flashcard[];
}

export interface Grade {
  score: number;
  feedback: string;
  missing: string[];
}

export interface UsageEntry {
  at: string;
  task: UsageTask;
  model: string;
  input: number;
  output: number;
  cacheRead: number;
  cacheWrite: number;
  cost: number;
  /** Réponse interrompue avant la fin : sortie estimée d'après le texte reçu. */
  estimated?: boolean;
}

export interface UsageSummary {
  month: string;
  total: number;
  budget: number;
  calls: number;
  byTask: Partial<Record<UsageTask, { cost: number; calls: number }>>;
  cacheReadTokens: number;
}

// ───────────── Veille ─────────────

export type VeilleCategory = "alerte" | "vuln" | "actu" | "recherche" | "reglementaire";

export interface VeilleItem {
  id: string;
  source: string;
  sourceName: string;
  category: VeilleCategory;
  lang: "fr" | "en";
  title: string;
  link: string;
  summary: string;
  date: string;
  modules: string[];
  tracks: string[];
  /** CVE citées dans le titre ou le résumé. */
  cves?: string[];
  /** CVE citées dont l'exploitation est confirmée (catalogue KEV de la CISA). */
  exploited?: string[];
  ransomware?: boolean;
}

export interface KevItem {
  cve: string;
  vendor: string;
  product: string;
  name: string;
  dateAdded: string;
  dueDate: string;
  description: string;
  ransomware: boolean;
}

export interface VeilleFeed {
  fetchedAt: string | null;
  items: VeilleItem[];
  kev: KevItem[];
  errors: string[];
}
