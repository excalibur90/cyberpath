import { DAY, dayKey } from "@/lib/learning";

const WEEKS = 16;
const DAYS = ["L", "M", "M", "J", "V", "S", "D"];

function level(xp: number) {
  if (!xp) return 0;
  if (xp < 25) return 1;
  if (xp < 60) return 2;
  if (xp < 120) return 3;
  return 4;
}

const SHADES = [
  "var(--surface-2)",
  "color-mix(in srgb, var(--accent) 30%, var(--surface-2))",
  "color-mix(in srgb, var(--accent) 55%, var(--surface-2))",
  "color-mix(in srgb, var(--accent) 80%, var(--surface-2))",
  "var(--accent)",
];

/** Calendrier d'activité des 16 dernières semaines (une case par jour). */
export function Heatmap({ activity, now }: { activity: Record<string, number>; now: number }) {
  const today = new Date(now);
  const mondayOffset = (today.getDay() + 6) % 7;
  const start = now - (mondayOffset + (WEEKS - 1) * 7) * DAY;
  const weeks = Array.from({ length: WEEKS }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const t = start + (w * 7 + d) * DAY;
      return { t, key: dayKey(t), future: t > now };
    }),
  );
  return (
    <div className="flex gap-1 overflow-x-auto" role="img" aria-label="Calendrier d'activité">
      <div className="mr-1 grid grid-rows-7 gap-1 text-[10px] leading-3 text-muted">
        {DAYS.map((d, i) => (
          <span key={i} className="h-3">{i % 2 === 0 ? d : ""}</span>
        ))}
      </div>
      {weeks.map((week, w) => (
        <div key={w} className="grid grid-rows-7 gap-1">
          {week.map((day) => (
            <span
              key={day.key}
              title={day.future ? "" : `${day.key} : ${activity[day.key] ?? 0} XP`}
              className="size-3 rounded-[3px]"
              style={{ background: day.future ? "transparent" : SHADES[level(activity[day.key] ?? 0)] }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
