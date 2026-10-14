import { Cloud, Code, Layers, type LucideIcon, Radar, Scale } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";

/** Identité visuelle de chaque parcours : une couleur (définie dans globals.css, claire et sombre) et une icône. */
const TRACK_ICON: Record<string, LucideIcon> = {
  fondamentaux: Layers,
  soc: Radar,
  grc: Scale,
  cloud: Cloud,
  appsec: Code,
};

export const trackColor = (trackId: string) => `var(--t-${trackId}, var(--accent))`;

/** Style qui expose la couleur du parcours à ses enfants sous la variable --tc. */
export const trackVars = (trackId: string) => ({ "--tc": trackColor(trackId) }) as CSSProperties;

/** Pastille carrée avec l'icône du parcours, sur un fond teinté. */
export function TrackIcon({ trackId, size = 40, className = "" }: { trackId: string; size?: number; className?: string }) {
  const Icon = TRACK_ICON[trackId] ?? Layers;
  return (
    <span
      className={`inline-grid shrink-0 place-items-center rounded-xl bg-[color-mix(in_oklab,var(--tc)_14%,transparent)] text-[var(--tc)] ${className}`}
      style={{ ...trackVars(trackId), width: size, height: size }}
      aria-hidden
    >
      <Icon size={Math.round(size * 0.5)} strokeWidth={1.75} />
    </span>
  );
}

/** Anneau de progression coloré. */
export function Ring({
  value,
  size = 56,
  stroke = 5,
  color = "var(--accent)",
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  children?: ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, value));
  return (
    <div className="relative inline-grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-2)" strokeWidth={stroke} />
        {pct > 0 && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - pct)}
            style={{ transition: "stroke-dashoffset 0.8s ease" }}
          />
        )}
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  );
}

/** Barre de progression épaisse, à la couleur du parcours. */
export function Bar({ value, color = "var(--accent)", className = "" }: { value: number; color?: string; className?: string }) {
  const pct = Math.round(Math.max(0, Math.min(100, value)));
  return (
    <div className={`h-1.5 overflow-hidden rounded-full bg-surface-2 ${className}`} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}
