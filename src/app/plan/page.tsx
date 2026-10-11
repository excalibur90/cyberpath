"use client";

import Link from "next/link";
import { useProgress } from "@/components/ProgressProvider";
import { LearnHeader } from "@/components/LearnTabs";
import { PrepareAhead } from "@/components/PrepareAhead";
import { Stat, btn } from "@/components/ui";
import { certifications } from "@/data/certifications";
import { DAY, buildPlan } from "@/lib/learning";

const fmt = (t: number) => new Date(t).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
const link = "text-text underline decoration-border underline-offset-4 hover:decoration-text";

export default function PlanPage() {
  const { progress, loaded, loadedAt, update } = useProgress();
  if (!loaded) return <p className="text-sm text-muted">Chargement…</p>;

  if (!progress.profile) {
    return (
      <div className="animate-fade">
        <LearnHeader intro="Pour construire ton plan, indique d'abord ton objectif et ton temps disponible." />
        <Link href="/bienvenue" className={btn.primary}>Personnaliser mon parcours</Link>
      </div>
    );
  }

  const plan = buildPlan(progress);
  const profile = progress.profile;
  const end = loadedAt + plan.weeks * 7 * DAY;
  const weeks = [...new Set([...plan.items.map((i) => i.startWeek), ...plan.milestones.map((m) => m.week)])].sort((a, b) => a - b);
  const expressCount = plan.items.filter((i) => i.mode === "express").length;
  const idsUntil = (week: number) => plan.items.filter((i) => i.startWeek < week).map((i) => i.module.id);
  const scopes = [
    { label: "Cette semaine", moduleIds: idsUntil(1) },
    { label: "4 semaines", moduleIds: idsUntil(4) },
    { label: "Tout le plan", moduleIds: plan.items.map((i) => i.module.id).slice(0, 40) },
  ].filter((s) => s.moduleIds.length > 0);

  return (
    <div className="animate-fade">
      <LearnHeader intro="Recalculé à chaque visite selon ta progression et ton niveau. Les modules sous ton niveau se valident par test express." />

      <div className="mb-6 grid grid-cols-2 gap-6 sm:grid-cols-3">
        <Stat value={`${Math.round(plan.totalHours)} h`} label={`${plan.items.length} modules, dont ${expressCount} en test express`} />
        <Stat
          value={plan.weeks ? new Date(end).toLocaleDateString("fr-FR", { month: "short", year: "numeric" }) : "Terminé"}
          label={`fin estimée · ${plan.weeks} semaine(s)`}
        />
        <div>
          <div className="flex gap-3 text-2xl font-semibold tabular-nums tracking-tight">
            {[3, 5, 8, 12, 20].map((h) => (
              <button
                key={h}
                onClick={() => update((p) => ({ ...p, profile: { ...profile, hoursPerWeek: h } }))}
                className={profile.hoursPerWeek === h ? "text-text" : "text-border hover:text-muted"}
                aria-pressed={profile.hoursPerWeek === h}
              >
                {h}
              </button>
            ))}
          </div>
          <p className="mt-0.5 text-xs text-muted">heures par semaine</p>
        </div>
      </div>

      {!progress.diagnostic && (
        <p className="mb-6 text-sm text-muted">
          <Link href="/diagnostic" className={link}>Passe le test de positionnement</Link> : les modules que tu maîtrises passeront en test express et ton plan
          sera plus court.
        </p>
      )}

      {scopes.length > 0 && (
        <div className="mt-12">
          <PrepareAhead scopes={scopes} />
        </div>
      )}

      <ol className="mt-12">
        {weeks.map((w) => {
          const starting = plan.items.filter((i) => i.startWeek === w);
          const milestones = plan.milestones.filter((m) => m.week === w);
          return (
            <li key={w} className="grid gap-2 border-t border-border py-6 sm:grid-cols-[9rem_1fr] sm:gap-8">
              <p className="text-sm">
                <span className={w === 0 ? "font-medium" : ""}>{w === 0 ? "Cette semaine" : `Semaine ${w + 1}`}</span>
                <span className="block text-xs text-muted">dès le {fmt(loadedAt + w * 7 * DAY)}</span>
              </p>
              <ul className="flex flex-col gap-3">
                {starting.map((i) => (
                  <li key={i.module.id}>
                    <Link href={`/parcours/${i.track.id}/${i.module.id}`} className="group flex items-baseline justify-between gap-4 text-sm">
                      <span className="group-hover:text-accent">{i.module.title}</span>
                      <span className="shrink-0 text-xs text-muted">
                        {i.mode === "express" ? "test express" : `${i.hours} h`}
                        {i.endWeek > i.startWeek && ` · ${i.endWeek - i.startWeek + 1} sem.`}
                      </span>
                    </Link>
                    <span className="text-xs text-muted">{i.track.title.split(" –")[0]}</span>
                  </li>
                ))}
                {milestones.map((m) => (
                  <li key={m.trackId} className="border-l-2 border-accent pl-3 text-sm">
                    <p>{m.label}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      Moment idéal pour viser{" "}
                      {m.certIds.map((id, k) => {
                        const c = certifications.find((x) => x.id === id)!;
                        return (
                          <span key={id}>
                            {k > 0 && " ou "}
                            <Link href={`/certifications/${id}`} className={link}>{c.name}</Link>
                          </span>
                        );
                      })}
                    </p>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
