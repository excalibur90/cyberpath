"use client";

import { ArrowRight, Check, Compass, FlaskConical, Flame, ShieldAlert, SquareStack, Target, Zap } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useProgress } from "@/components/ProgressProvider";
import { ReadinessCard } from "@/components/Readiness";
import { Bar, Ring, TrackIcon, trackColor, trackVars } from "@/components/visual";
import { labs } from "@/data/labs";
import { allModules, findModule, tracks } from "@/data/tracks";
import { DAILY_GOAL, DAY, buildPlan, countValidated, dayKey, dueCardIds, streak, trackCompletion } from "@/lib/learning";
import { featuredExam } from "@/lib/readiness";
import type { Module, ModuleProgress, Track, VeilleFeed } from "@/lib/types";
import { PageSkeleton } from "@/components/Skeleton";

const link = "text-text underline decoration-border underline-offset-4 hover:decoration-text";
const STEP_NAMES = ["Découvrir", "Comprendre", "Pratiquer", "Valider"];

/** Première étape non faite d'un module en cours (1 à 4). */
function nextStep(p?: ModuleProgress) {
  if (!p?.lessonRead) return 1;
  if (!p.tutorTurns && !p.explained?.length) return 2;
  if (!p.practiceDone) return 3;
  return 4;
}

export default function TodayPage() {
  const { progress, loaded, loadedAt } = useProgress();
  const [aiOk, setAiOk] = useState(true);
  const [feed, setFeed] = useState<VeilleFeed | null>(null);

  useEffect(() => {
    fetch("/api/ai/status")
      .then((r) => r.json())
      .then((s: { ok: boolean }) => setAiOk(s.ok))
      .catch(() => {});
    fetch("/api/veille?cached=1")
      .then((r) => r.json())
      .then(setFeed)
      .catch(() => {});
  }, []);

  if (!loaded) return <PageSkeleton />;

  const now = loadedAt;
  const days = streak(progress.activity, now);
  const todayXp = progress.activity[dayKey(now)] ?? 0;
  const due = dueCardIds(progress, now);
  const featured = featuredExam(progress);
  const plan = buildPlan(progress);
  const current = allModules
    .map((e) => ({ ...e, p: progress.modules[e.module.id] }))
    .filter((e) => e.p?.status === "en_cours" && e.p.lastVisited)
    .sort((a, b) => (b.p!.lastVisited ?? "").localeCompare(a.p!.lastVisited ?? ""))[0];
  const next = plan.items.find((i) => i.module.id !== current?.module.id);
  const alerts = feed?.items.filter((i) => i.category === "alerte").slice(0, 3) ?? [];
  const newKev = feed?.kev.filter((k) => Date.parse(k.dateAdded) >= now - 7 * DAY).length ?? 0;
  const hour = new Date(now).getHours();
  const date = new Date(now).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  const validated = countValidated(progress);
  const mastered = Object.values(progress.concepts).filter((c) => c.mastery >= 75).length;
  // Sans profil, l'écran d'accueil complet n'est montré qu'à un vrai débutant : sinon, on reprend là où il en est.
  const started = progress.xp > 0 || Object.keys(progress.modules).length > 0;
  // Lab conseillé : celui d'un module déjà validé, pas encore tenté. On met en pratique ce qu'on vient d'apprendre.
  const lab = labs.find((l) => progress.modules[l.moduleId]?.status === "valide" && !progress.labs[l.id]);
  const goalReached = todayXp >= DAILY_GOAL;

  return (
    <div className="animate-fade flex flex-col gap-10">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-sm text-muted first-letter:uppercase">{date}</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">{hour >= 18 ? "Bonsoir" : "Bonjour"}</h1>
        </div>
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2" title="Jours d'affilée avec au moins une activité">
            <Flame size={22} className={days > 0 ? "text-[var(--streak)]" : "text-muted"} fill={days > 0 ? "currentColor" : "none"} strokeWidth={1.75} />
            <div className="leading-tight">
              <p className="text-lg font-semibold tabular-nums">{days}</p>
              <p className="text-[11px] text-muted">jour{days > 1 ? "s" : ""} d&apos;affilée</p>
            </div>
          </div>
          <div className="flex items-center gap-2" title="Objectif quotidien">
            <Ring value={todayXp / DAILY_GOAL} size={44} stroke={5} color={goalReached ? "var(--success)" : "var(--accent)"}>
              {goalReached ? <Check size={16} className="text-success" /> : <span className="text-[10px] font-medium tabular-nums">{todayXp}</span>}
            </Ring>
            <div className="leading-tight">
              <p className="text-lg font-semibold tabular-nums">
                {todayXp}
                <span className="text-sm font-normal text-muted">{goalReached ? " XP" : `/${DAILY_GOAL}`}</span>
              </p>
              <p className={`text-[11px] ${goalReached ? "text-success" : "text-muted"}`}>{goalReached ? "objectif du jour atteint" : "XP aujourd'hui"}</p>
            </div>
          </div>
        </div>
      </header>

      {!aiOk && (
        <p className="-mt-4 flex items-center gap-2 text-xs text-muted">
          <span className="size-1.5 shrink-0 rounded-full bg-warning" />
          <span>
            Tuteur IA non configuré (tout le reste fonctionne sans) :{" "}
            <Link href="/parametres" className={link}>ajouter une clé API ou une IA locale</Link>
          </span>
        </p>
      )}

      {!progress.profile && !started ? (
        <Welcome />
      ) : current ? (
        <Hero track={current.track} module={current.module} p={current.p} label="Reprendre" />
      ) : next ? (
        <Hero track={next.track} module={next.module} p={progress.modules[next.module.id]} label={next.mode === "express" ? "Prochaine étape · test express" : "Prochaine étape"} express={next.mode === "express"} />
      ) : (
        <p className="rounded-2xl border border-border p-6 text-sm">Tous les modules du plan sont validés. Bravo !</p>
      )}

      {(progress.profile || started) && (
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {!progress.diagnostic && (
            <Task icon={<Target size={18} />} title="Test de positionnement" detail="20 questions pour sauter ce que tu sais déjà" href="/diagnostic" tone="var(--accent)" />
          )}
          {due.length > 0 && (
            <Task icon={<SquareStack size={18} />} title={`${due.length} carte${due.length > 1 ? "s" : ""} à réviser`} detail="Quelques minutes, avant d'oublier" href="/revision" tone="var(--t-soc)" />
          )}
          {next && current && (
            <Task
              icon={next.mode === "express" ? <Zap size={18} /> : <ArrowRight size={18} />}
              title={next.module.title}
              detail={next.mode === "express" ? "Sous ton niveau : valide-le en 8 questions" : `Ensuite dans ton plan · ${next.hours} h`}
              href={`/parcours/${next.track.id}/${next.module.id}${next.mode === "express" ? "?etape=4&express=1" : ""}`}
              tone={trackColor(next.track.id)}
            />
          )}
          {lab && (
            <Task
              icon={<FlaskConical size={18} />}
              title={lab.title}
              detail={`Lab · ${lab.minutes} min · mets en pratique « ${findModule(lab.moduleId)!.module.title} »`}
              href={`/labs/${lab.id}`}
              tone={trackColor(findModule(lab.moduleId)!.track.id)}
            />
          )}
          {!progress.profile && (
            <Task icon={<Compass size={18} />} title="Choisis ton objectif" detail="Métier visé et rythme : ton plan s'y adapte" href="/bienvenue" tone="var(--accent)" />
          )}
        </section>
      )}

      {loaded && featured && <ReadinessCard certId={featured.certId} />}

      <section className="grid gap-8 md:grid-cols-[1.2fr_1fr]">
        <div>
          <SectionHead title="Ta semaine" />
          <WeekChart activity={progress.activity} now={now} />
          <div className="mt-6 grid grid-cols-3 gap-3">
            <Stat value={validated} label="modules validés" />
            <Stat value={mastered} label="notions maîtrisées" />
            <Stat value={progress.xp} label="XP au total" />
          </div>
        </div>

        <div>
          <SectionHead title="Alertes de sécurité" href="/veille" action="Toute la veille" />
          {feed?.fetchedAt ? (
            <div className="rounded-2xl border border-border">
              <ul className="divide-y divide-border">
                {alerts.map((a) => (
                  <li key={a.id}>
                    <a href={a.link} target="_blank" rel="noopener noreferrer" className="flex gap-3 px-4 py-3 text-sm hover:bg-surface-2/60">
                      <ShieldAlert size={16} className="mt-0.5 shrink-0 text-danger" />
                      <span className="line-clamp-2 leading-snug">{a.title}</span>
                    </a>
                  </li>
                ))}
              </ul>
              <p className="border-t border-border px-4 py-3 text-xs text-muted">
                <span className="font-semibold tabular-nums text-text">{newKev}</span> faille{newKev > 1 ? "s" : ""} activement exploitée{newKev > 1 ? "s" : ""} ajoutée
                {newKev > 1 ? "s" : ""} cette semaine (CISA KEV)
              </p>
            </div>
          ) : (
            <p className="text-sm text-muted">
              <Link href="/veille" className={link}>Ouvre la veille</Link> pour charger les dernières alertes.
            </p>
          )}
        </div>
      </section>

      <section>
        <SectionHead title="Tes parcours" href="/parcours" action="Tout voir" />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {tracks
            .filter((t) => !t.optional || progress.profile?.goal === t.id || t.modules.some((m) => progress.modules[m.id]))
            .map((t) => {
            const c = trackCompletion(progress, t);
            const goal = progress.profile?.goal === t.id;
            return (
              <Link
                key={t.id}
                href={`/parcours/${t.id}`}
                style={trackVars(t.id)}
                className="group flex items-center gap-4 rounded-2xl border border-border p-4 transition-colors hover:border-[var(--tc)]"
              >
                <TrackIcon trackId={t.id} size={44} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{t.title.split(" –")[0]}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    {c.done === c.total ? (
                      <span className="inline-flex items-center gap-1 font-medium text-[var(--tc)]">
                        <Check size={13} strokeWidth={2.5} /> Terminé
                      </span>
                    ) : (
                      `${c.done}/${c.total} modules`
                    )}
                    {goal ? " · ton objectif" : ""}
                  </p>
                  <Bar value={c.ratio * 100} color="var(--tc)" className="mt-2.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

/** Grande carte « Reprendre » : le module en cours, ses étapes, et un seul bouton. */
function Hero({ track, module, p, label, express }: { track: Track; module: Module; p?: ModuleProgress; label: string; express?: boolean }) {
  const step = express ? 4 : nextStep(p);
  const done = [Boolean(p?.lessonRead), Boolean(p?.tutorTurns || p?.explained?.length), Boolean(p?.practiceDone), p?.status === "valide"];
  const href = `/parcours/${track.id}/${module.id}?etape=${step}${express ? "&express=1" : ""}`;
  return (
    <section
      style={trackVars(track.id)}
      className="relative overflow-hidden rounded-3xl border border-[color-mix(in_oklab,var(--tc)_30%,var(--border))] bg-[linear-gradient(135deg,color-mix(in_oklab,var(--tc)_13%,var(--bg)),var(--bg)_70%)] p-6 sm:p-8"
    >
      <div className="flex items-start gap-4">
        <TrackIcon trackId={track.id} size={48} />
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--tc)]">
            {label} · {track.title.split(" –")[0]}
          </p>
          <h2 className="mt-1 text-xl font-semibold leading-snug tracking-tight sm:text-2xl">{module.title}</h2>
          <p className="mt-1.5 text-sm text-muted">{module.summary}</p>
        </div>
      </div>

      <ol className="mt-7 grid grid-cols-4 gap-2" aria-label="Étapes du module">
        {STEP_NAMES.map((s, i) => (
          <li key={s}>
            <span className={`block h-1.5 rounded-full ${done[i] ? "bg-[var(--tc)]" : i + 1 === step ? "bg-[color-mix(in_oklab,var(--tc)_40%,var(--surface-2))]" : "bg-surface-2"}`} />
            <span className={`mt-1.5 block truncate text-[11px] ${i + 1 === step ? "font-medium text-text" : "text-muted"}`}>{s}</span>
          </li>
        ))}
      </ol>

      <Link
        href={href}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--tc)] px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-transform hover:-translate-y-px dark:text-black"
      >
        {express ? "Passer le test express" : `Continuer : ${STEP_NAMES[step - 1]}`}
        <ArrowRight size={16} />
      </Link>
    </section>
  );
}

function Welcome() {
  const steps = [
    { title: "Ton objectif", text: "Le métier visé et ton temps disponible." },
    { title: "Ton niveau", text: "Un test court pour ne pas refaire ce que tu sais." },
    { title: "Ton plan", text: "Les modules dans le bon ordre, semaine par semaine." },
  ];
  return (
    <section className="rounded-3xl border border-border bg-[linear-gradient(135deg,var(--accent-soft),var(--bg)_70%)] p-6 sm:p-8">
      <h2 className="text-xl font-semibold tracking-tight">Construisons ton parcours</h2>
      <p className="mt-1.5 max-w-lg text-sm text-muted">Trois étapes, une minute : ensuite, chaque jour, l&apos;application te dit quoi faire.</p>
      <ol className="mt-6 grid gap-4 sm:grid-cols-3">
        {steps.map((s, i) => (
          <li key={s.title} className="flex gap-3">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-accent text-xs font-semibold text-accent-fg">{i + 1}</span>
            <span>
              <span className="block text-sm font-medium">{s.title}</span>
              <span className="mt-0.5 block text-xs leading-relaxed text-muted">{s.text}</span>
            </span>
          </li>
        ))}
      </ol>
      <Link href="/bienvenue" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-text px-4 py-2.5 text-sm font-medium text-bg hover:opacity-90">
        Commencer <ArrowRight size={16} />
      </Link>
    </section>
  );
}

function Task({ icon, title, detail, href, tone }: { icon: React.ReactNode; title: string; detail: string; href: string; tone: string }) {
  return (
    <Link href={href} className="group flex items-center gap-3 rounded-2xl border border-border p-4 transition-colors hover:bg-surface-2/50">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl" style={{ color: tone, background: `color-mix(in oklab, ${tone} 14%, transparent)` }}>
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{title}</span>
        <span className="mt-0.5 block truncate text-xs text-muted">{detail}</span>
      </span>
      <ArrowRight size={16} className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

/** XP des 7 derniers jours, avec la ligne d'objectif quotidien. */
function WeekChart({ activity, now }: { activity: Record<string, number>; now: number }) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const t = now - (6 - i) * DAY;
    return { key: dayKey(t), label: new Date(t).toLocaleDateString("fr-FR", { weekday: "narrow" }), xp: activity[dayKey(t)] ?? 0, today: i === 6 };
  });
  const max = Math.max(DAILY_GOAL * 1.5, ...days.map((d) => d.xp));
  const goalPct = (DAILY_GOAL / max) * 100;
  return (
    <div className="rounded-2xl border border-border p-4">
      <div className="mb-3 flex items-center justify-between gap-3 text-[11px] text-muted">
        <span>XP gagnés par jour</span>
        <span className="flex items-center gap-1.5">
          <span className="w-4 border-t border-dashed border-[color-mix(in_oklab,var(--text)_45%,transparent)]" aria-hidden />
          objectif {DAILY_GOAL} XP
        </span>
      </div>
      <div className="relative flex h-28 items-end gap-2">
        <div
          className="pointer-events-none absolute inset-x-0 z-10 border-t border-dashed border-[color-mix(in_oklab,var(--text)_45%,transparent)]"
          style={{ bottom: `${goalPct}%` }}
          aria-hidden
        />
        {days.map((d) => (
          <div key={d.key} className="flex h-full flex-1 flex-col justify-end" title={`${d.xp} XP`}>
            <div
              className={`w-full rounded-md transition-all duration-700 ${d.xp >= DAILY_GOAL ? "bg-accent" : d.xp > 0 ? "bg-[color-mix(in_oklab,var(--accent)_45%,var(--surface-2))]" : "bg-surface-2"}`}
              style={{ height: `${Math.max(4, (d.xp / max) * 100)}%` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2">
        {days.map((d) => (
          <span key={d.key} className={`flex-1 text-center text-[11px] uppercase ${d.today ? "font-semibold text-text" : "text-muted"}`}>
            {d.label}
          </span>
        ))}
      </div>
    </div>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="rounded-2xl bg-surface-2/60 px-3 py-3">
      <p className="text-xl font-semibold tabular-nums tracking-tight">{value}</p>
      <p className="mt-0.5 text-[11px] leading-tight text-muted">{label}</p>
    </div>
  );
}

function SectionHead({ title, href, action }: { title: string; href?: string; action?: string }) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-3">
      <h2 className="text-sm font-semibold">{title}</h2>
      {href && (
        <Link href={href} className="text-xs text-muted hover:text-text">
          {action}
        </Link>
      )}
    </div>
  );
}
