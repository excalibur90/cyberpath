"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Heatmap } from "@/components/Heatmap";
import { useProgress } from "@/components/ProgressProvider";
import { ProgressBar, SectionTitle, Stat, btn } from "@/components/ui";
import { BADGES } from "@/data/badges";
import { certifications } from "@/data/certifications";
import { allModules, tracks } from "@/data/tracks";
import { DAILY_GOAL, buildPlan, countValidated, dayKey, dueCardIds, rankFor, streak, trackCompletion } from "@/lib/learning";
import type { VeilleFeed } from "@/lib/types";

const GOAL_LABEL = { soc: "analyste SOC", grc: "consultant GRC", cloud: "sécurité du cloud", explorer: "explorer tous les domaines" };
const link = "underline decoration-border underline-offset-4 hover:decoration-text";

export default function Dashboard() {
  const { progress, loaded, loadedAt } = useProgress();
  const [aiStatus, setAiStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [feed, setFeed] = useState<VeilleFeed | null>(null);

  useEffect(() => {
    fetch("/api/ai/status")
      .then((r) => r.json())
      .then(setAiStatus)
      .catch(() => {});
    fetch("/api/veille?cached=1")
      .then((r) => r.json())
      .then(setFeed)
      .catch(() => {});
  }, []);

  if (!loaded) return <p className="text-sm text-muted">Chargement…</p>;

  const now = loadedAt;
  const rank = rankFor(progress.xp);
  const days = streak(progress.activity, now);
  const todayXp = progress.activity[dayKey(now)] ?? 0;
  const due = dueCardIds(progress, now);
  const plan = buildPlan(progress);
  const thisWeek = plan.items.filter((i) => i.startWeek === 0);
  const inProgress = allModules
    .map((e) => ({ ...e, p: progress.modules[e.module.id] }))
    .filter((e) => e.p?.status === "en_cours" && e.p.lastVisited)
    .sort((a, b) => (b.p!.lastVisited ?? "").localeCompare(a.p!.lastVisited ?? ""));
  const nextItem = plan.items[0];
  const goals = certifications.filter((c) => progress.certGoals.includes(c.id));
  const alerts = feed?.items.filter((i) => i.category === "alerte").slice(0, 3) ?? [];
  const newKev = feed?.kev.filter((k) => Date.parse(k.dateAdded) >= now - 7 * 86_400_000).length ?? 0;
  const name = progress.profile?.firstName;

  // La « prochaine action » la plus utile : réviser ce qui va être oublié, finir ce qui est commencé, avancer dans le plan.
  const action = due.length
    ? { title: `${due.length} carte(s) à réviser`, text: "Quelques minutes maintenant t'évitent de tout réapprendre plus tard.", href: "/revision", cta: "Réviser" }
    : inProgress[0]
      ? { title: inProgress[0].module.title, text: `Reprends là où tu t'es arrêté · ${inProgress[0].track.title}`, href: `/parcours/${inProgress[0].track.id}/${inProgress[0].module.id}`, cta: "Continuer" }
      : nextItem
        ? {
            title: nextItem.module.title,
            text: nextItem.mode === "express" ? "Sous ton niveau : valide-le par un test express." : `Prochain module de ton plan · ${nextItem.track.title}`,
            href: `/parcours/${nextItem.track.id}/${nextItem.module.id}`,
            cta: nextItem.mode === "express" ? "Test express" : "Commencer",
          }
        : null;

  return (
    <div className="animate-fade flex flex-col gap-14">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">{name ? `Bonjour ${name}` : "Bonjour"}</h1>
        {progress.profile && (
          <p className="mt-1 text-sm text-muted">
            Objectif : {GOAL_LABEL[progress.profile.goal]}
            {plan.weeks > 0 && ` · fin estimée dans ${plan.weeks} semaine(s)`}
          </p>
        )}
        {aiStatus && !aiStatus.ok && (
          <p className="mt-3 flex items-center gap-2 text-xs text-muted">
            <span className="size-1.5 shrink-0 rounded-full bg-warning" />
            <span>
              IA non configurée.{" "}
              <Link href="/parametres" className={`text-text ${link}`}>Ajouter une clé API ou choisir l&apos;IA locale</Link>
            </span>
          </p>
        )}
        <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-4">
          <Stat
            value={<span className="text-lg sm:text-2xl">{rank.label}</span>}
            label={rank.next ? `${rank.toNext} XP avant ${rank.next}` : "Rang maximal"}
          />
          <Stat value={progress.xp} label="XP au total" />
          <Stat value={`${todayXp}/${DAILY_GOAL}`} label="XP aujourd'hui" />
          <Stat value={days} label={days > 1 ? "jours d'affilée" : "jour d'affilée"} />
        </div>
      </header>

      {!progress.profile ? (
        <section className="flex flex-col gap-4 border-t border-border pt-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-medium">Personnalise ton parcours</p>
            <p className="mt-1 text-sm text-muted">Ton objectif et ton temps disponible construisent ton plan d&apos;étude. Une minute.</p>
          </div>
          <Link href="/bienvenue" className={btn.primary}>Commencer</Link>
        </section>
      ) : (
        action && (
          <section className="flex flex-col gap-4 border-t border-border pt-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs text-muted">Prochaine action</p>
              <p className="mt-1 text-lg font-medium">{action.title}</p>
              <p className="mt-0.5 text-sm text-muted">{action.text}</p>
            </div>
            <Link href={action.href} className={btn.primary}>{action.cta}</Link>
          </section>
        )
      )}

      {progress.profile && !progress.diagnostic && (
        <p className="-mt-8 text-sm text-muted">
          Conseil : <Link href="/diagnostic" className={`text-text ${link}`}>passe le test de positionnement</Link> pour sauter ce que tu sais déjà.
        </p>
      )}

      <div className="grid gap-14 md:grid-cols-2 md:gap-10">
        <section>
          <SectionTitle action={<Link href="/plan" className="text-xs text-muted hover:text-text">Tout le plan</Link>}>Cette semaine</SectionTitle>
          {thisWeek.length ? (
            <ul className="divide-y divide-border border-y border-border text-sm">
              {thisWeek.slice(0, 5).map((i) => (
                <li key={i.module.id}>
                  <Link href={`/parcours/${i.track.id}/${i.module.id}`} className="flex items-center justify-between gap-3 py-2.5 hover:text-accent">
                    <span className="truncate">{i.module.title}</span>
                    <span className="shrink-0 text-xs text-muted">{i.mode === "express" ? "test express" : `${i.hours} h`}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">{progress.profile ? "Tout est validé." : "Renseigne ton profil pour obtenir un plan."}</p>
          )}
        </section>

        <section>
          <SectionTitle action={<Link href="/veille" className="text-xs text-muted hover:text-text">Toute la veille</Link>}>Veille</SectionTitle>
          {feed?.fetchedAt ? (
            <>
              <ul className="divide-y divide-border border-y border-border text-sm">
                {alerts.map((a) => (
                  <li key={a.id} className="py-2.5">
                    <a href={a.link} target="_blank" rel="noopener noreferrer" className="line-clamp-2 hover:text-accent">
                      <span className="mr-2 text-xs text-danger">Alerte</span>
                      {a.title}
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-muted">{newKev} faille(s) activement exploitée(s) ajoutée(s) cette semaine (CISA KEV)</p>
            </>
          ) : (
            <p className="text-sm text-muted">Ouvre la page Veille pour charger les dernières alertes.</p>
          )}
        </section>
      </div>

      <section>
        <SectionTitle action={<span className="text-xs text-muted">{countValidated(progress)}/{allModules.length} modules</span>}>Parcours</SectionTitle>
        <div className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
          {tracks.map((t) => {
            const c = trackCompletion(progress, t);
            return (
              <Link key={t.id} href={`/parcours/${t.id}`} className="block hover:opacity-70">
                <ProgressBar value={c.ratio * 100} label={`${t.title.split(" –")[0]} · ${c.done}/${c.total}`} />
              </Link>
            );
          })}
        </div>
      </section>

      <section>
        <SectionTitle>Activité</SectionTitle>
        <Heatmap activity={progress.activity} now={now} />
      </section>

      <section>
        <SectionTitle action={<span className="text-xs text-muted">{progress.badges.length}/{BADGES.length}</span>}>Badges</SectionTitle>
        <ul className="flex flex-wrap gap-2">
          {BADGES.map((b) => {
            const earned = progress.badges.includes(b.id);
            return (
              <li
                key={b.id}
                title={b.description}
                className={`rounded-md border px-2.5 py-1 text-xs ${earned ? "border-text text-text" : "border-border text-muted opacity-60"}`}
              >
                {earned && "✓ "}
                {b.label}
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <SectionTitle action={<Link href="/certifications" className="text-xs text-muted hover:text-text">Explorer</Link>}>Objectifs de certification</SectionTitle>
        {goals.length === 0 ? (
          <p className="text-sm text-muted">Aucun objectif pour l&apos;instant.</p>
        ) : (
          <ul className="divide-y divide-border border-y border-border">
            {goals.map((c) => {
              const mods = tracks.filter((t) => c.tracks.includes(t.id)).flatMap((t) => t.modules);
              const done = mods.filter((m) => progress.modules[m.id]?.status === "valide").length;
              return (
                <li key={c.id} className="py-3">
                  <Link href={`/certifications/${c.id}`} className="block hover:opacity-70">
                    <div className="mb-2 flex items-baseline justify-between gap-3 text-sm">
                      <span className="font-medium">{c.name}</span>
                      <span className="shrink-0 text-xs text-muted">{c.priceDisplay}</span>
                    </div>
                    <ProgressBar value={mods.length ? (done / mods.length) * 100 : 0} thin />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
