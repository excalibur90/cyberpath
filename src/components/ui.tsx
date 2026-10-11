import { LEVEL_LABEL, type Level, type ModuleProgress } from "@/lib/types";

/** Boutons : un seul bouton principal (noir sur blanc) par zone, le reste en secondaire ou en lien. */
export const btn = {
  primary:
    "inline-flex items-center justify-center gap-2 rounded-md bg-text px-3.5 py-2 text-sm font-medium text-bg transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-40",
  secondary:
    "inline-flex items-center justify-center gap-2 rounded-md border border-border px-3.5 py-2 text-sm font-medium transition-colors hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-40",
  ghost:
    "inline-flex items-center justify-center gap-2 rounded-md px-2 py-1.5 text-sm text-muted transition-colors hover:text-text disabled:opacity-40",
};

export const card = "rounded-lg border border-border p-5";

export function PageHeader({ title, subtitle }: { title: string; subtitle?: React.ReactNode }) {
  return (
    <header className="mb-10">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      {subtitle && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">{subtitle}</p>}
    </header>
  );
}

/** Titre de section discret. */
export function SectionTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-3">
      <h2 className="text-sm font-medium">{children}</h2>
      {action}
    </div>
  );
}

const LEVEL_DOT: Record<Level, string> = {
  debutant: "bg-success",
  intermediaire: "bg-warning",
  avance: "bg-danger",
};

export function LevelBadge({ level }: { level: Level }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted">
      <span className={`size-1.5 rounded-full ${LEVEL_DOT[level]}`} />
      {LEVEL_LABEL[level]}
    </span>
  );
}

export function Tag({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "accent" | "warning" }) {
  const styles = {
    neutral: "border-border text-muted",
    accent: "border-accent/40 text-accent",
    warning: "border-warning/40 text-warning",
  };
  return <span className={`rounded border px-1.5 py-px text-xs ${styles[tone]}`}>{children}</span>;
}

export function StatusBadge({ progress }: { progress?: ModuleProgress }) {
  if (!progress) return <span className="text-xs text-muted">Non commencé</span>;
  if (progress.status === "valide")
    return (
      <span className="text-xs text-success">
        ✓ {progress.validatedBy === "express" ? "Validé par test express" : "Validé"} · {progress.bestScore} %
      </span>
    );
  return <span className="text-xs text-muted">En cours{progress.lastScore !== undefined ? ` · ${progress.lastScore} %` : ""}</span>;
}

export function ProgressBar({ value, label, thin }: { value: number; label?: React.ReactNode; thin?: boolean }) {
  const pct = Math.round(Math.max(0, Math.min(100, value)));
  return (
    <div>
      {label && (
        <div className="mb-1.5 flex justify-between gap-3 text-xs text-muted">
          <span>{label}</span>
          <span className="tabular-nums">{pct} %</span>
        </div>
      )}
      <div
        className={`${thin ? "h-0.5" : "h-1"} overflow-hidden rounded-full bg-surface-2`}
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function Rating({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="text-muted">{label}</span>
      <span className="flex gap-1" aria-label={`${value} sur 5`}>
        {[1, 2, 3, 4, 5].map((i) => (
          <span key={i} className={`h-1 w-3 rounded-full ${i <= value ? "bg-text" : "bg-surface-2"}`} />
        ))}
      </span>
    </div>
  );
}

/** Anneau de progression fin (SVG). */
export function ProgressRing({
  value,
  size = 56,
  stroke = 3,
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  children?: React.ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, value));
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-2)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          style={{ transition: "stroke-dashoffset 0.6s ease" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  );
}

const MASTERY_DOT = {
  unknown: "bg-border",
  weak: "bg-danger",
  medium: "bg-warning",
  strong: "bg-success",
};

/** Notion avec un point coloré selon la maîtrise (gris si pas encore évaluée). */
export function ConceptChip({ label, mastery }: { label: string; mastery?: number }) {
  const tone = mastery === undefined ? "unknown" : mastery >= 75 ? "strong" : mastery >= 50 ? "medium" : "weak";
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-md border border-border px-2 py-1 text-xs"
      title={mastery === undefined ? "Pas encore évaluée" : `Maîtrise : ${mastery} %`}
    >
      <span className={`size-1.5 rounded-full ${MASTERY_DOT[tone]}`} />
      {label}
      {mastery !== undefined && <span className="tabular-nums text-muted">{mastery}</span>}
    </span>
  );
}

export function Kbd({ children }: { children: React.ReactNode }) {
  return <kbd className="rounded border border-border px-1 py-px font-mono text-[10px] text-muted">{children}</kbd>;
}

/** Chiffre clé : grande valeur, petit libellé. */
export function Stat({ value, label }: { value: React.ReactNode; label: string }) {
  return (
    <div>
      <p className="text-2xl font-semibold tabular-nums tracking-tight">{value}</p>
      <p className="mt-0.5 text-xs text-muted">{label}</p>
    </div>
  );
}
