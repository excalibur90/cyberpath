"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useProgress } from "@/components/ProgressProvider";
import { ProgressBar, SectionTitle, btn } from "@/components/ui";
import { allModules, tracks } from "@/data/tracks";
import { DAILY_GOAL, buildPlan, dayKey, dueCardIds, streak, trackCompletion } from "@/lib/learning";
import type { ModuleProgress, VeilleFeed } from "@/lib/types";

const link = "text-text underline decoration-border underline-offset-4 hover:decoration-text";
const STEP_NAMES = ["Découvrir", "Comprendre", "Pratiquer", "Valider"];

/** Première étape non faite d'un module en cours (1 à 4). */
function nextStep(p?: ModuleProgress) {
  if (!p?.lessonRead) return 1;
  if (!p.tutorTurns) return 2;
  if (!p.practiceDone) return 3;
  return 4;
}

interface Action {
  title: string;
  detail: string;
  href: string;
  cta: string;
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
    // Enregistre les leçons et quiz préparés en lot depuis la dernière visite.
    fetch("/api/prepare").catch(() => {});
  }, []);

  if (!loaded) return <p className="text-sm text-muted">Chargement…</p>;

  const now = loadedAt;
  const days = streak(progress.activity, now);
  const todayXp = progress.activity[dayKey(now)] ?? 0;
  const due = dueCardIds(progress, now);
  const plan = buildPlan(progress);
  const thisWeek = plan.items.filter((i) => i.startWeek === 0);
  const current = allModules
    .map((e) => ({ ...e, p: progress.modules[e.module.id] }))
    .filter((e) => e.p?.status === "en_cours" && e.p.lastVisited)
    .sort((a, b) => (b.p!.lastVisited ?? "").localeCompare(a.p!.lastVisited ?? ""))[0];
  const next = plan.items.find((i) => i.module.id !== current?.module.id);
  const alerts = feed?.items.filter((i) => i.category === "alerte").slice(0, 3) ?? [];
  const newKev = feed?.kev.filter((k) => Date.parse(k.dateAdded) >= now - 7 * 86_400_000).length ?? 0;
  const date = new Date(now).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

  // Les actions du jour, de la plus utile à la moins urgente.
  const actions: Action[] = [];
  if (current) {
    const step = nextStep(current.p);
    actions.push({
      title: current.module.title,
      detail: `En cours · étape suivante : ${STEP_NAMES[step - 1]}`,
      href: `/parcours/${current.track.id}/${current.module.id}?etape=${step}`,
      cta: "Continuer",
    });
  }
  if (due.length) {
    actions.push({ title: `${due.length} carte(s) à réviser`, detail: "Quelques minutes, avant d'oublier", href: "/revision", cta: "Réviser" });
  }
  if (next && actions.length < 3) {
    const express = next.mode === "express";
    actions.push({
      title: next.module.title,
      detail: express ? "Sous ton niveau : à valider par test express" : `Prochain module du plan · ${next.track.title.split(" –")[0]} · ${next.hours} h`,
      href: `/parcours/${next.track.id}/${next.module.id}${express ? "?etape=4&express=1" : ""}`,
      cta: express ? "Test express" : "Commencer",
    });
  }

  return (
    <div className="animate-fade flex flex-col gap-14">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Aujourd&apos;hui</h1>
        <p className="mt-1 text-sm text-muted">
          <span className="first-letter:uppercase">{date}</span>
          {days > 0 && ` · ${days} jour${days > 1 ? "s" : ""} d'affilée`}
          {` · ${todayXp}/${DAILY_GOAL} XP`}
        </p>
        {!aiOk && (
          <p className="mt-3 flex items-center gap-2 text-xs text-muted">
            <span className="size-1.5 shrink-0 rounded-full bg-warning" />
            <span>
              IA non configurée : <Link href="/parametres" className={link}>ajouter une clé API ou choisir l&apos;IA locale</Link>
            </span>
          </p>
        )}
      </header>

      {!progress.profile ? (
        <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-medium">Commence par personnaliser ton parcours</p>
            <p className="mt-1 text-sm text-muted">Métier visé, temps disponible et budget : une minute pour obtenir ton plan d&apos;étude.</p>
          </div>
          <Link href="/bienvenue" className={btn.primary}>Commencer</Link>
        </section>
      ) : (
        <section>
          <SectionTitle>À faire</SectionTitle>
          <ul className="divide-y divide-border border-y border-border">
            {!progress.diagnostic && (
              <li>
                <Row
                  title="Test de positionnement"
                  detail="20 questions, 10 minutes, pour sauter ce que tu sais déjà"
                  href="/diagnostic"
                  cta="Passer le test"
                  primary={actions.length === 0}
                />
              </li>
            )}
            {actions.map((a, i) => (
              <li key={a.href}>
                <Row {...a} primary={i === 0} />
              </li>
            ))}
          </ul>
          {actions.length === 0 && <p className="text-sm text-muted">Tout est validé. Bravo.</p>}
        </section>
      )}

      {progress.profile && thisWeek.length > 0 && (
        <section>
          <SectionTitle action={<Link href="/plan" className="text-xs text-muted hover:text-text">Tout le plan</Link>}>Cette semaine</SectionTitle>
          <ul className="divide-y divide-border border-y border-border text-sm">
            {thisWeek.map((i) => (
              <li key={i.module.id}>
                <Link href={`/parcours/${i.track.id}/${i.module.id}`} className="flex items-center justify-between gap-3 py-2.5 hover:text-accent">
                  <span className="truncate">{i.module.title}</span>
                  <span className="shrink-0 text-xs text-muted">{i.mode === "express" ? "test express" : `${i.hours} h`}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <SectionTitle action={<Link href="/veille" className="text-xs text-muted hover:text-text">Toute la veille</Link>}>Alertes de sécurité</SectionTitle>
        {feed?.fetchedAt ? (
          <>
            <ul className="divide-y divide-border border-y border-border text-sm">
              {alerts.map((a) => (
                <li key={a.id}>
                  <a href={a.link} target="_blank" rel="noopener noreferrer" className="block py-2.5 hover:text-accent">
                    {a.title}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-muted">{newKev} faille(s) activement exploitée(s) ajoutée(s) cette semaine au catalogue CISA KEV</p>
          </>
        ) : (
          <p className="text-sm text-muted">
            <Link href="/veille" className={link}>Ouvre la veille</Link> pour charger les dernières alertes.
          </p>
        )}
      </section>

      <section>
        <SectionTitle action={<Link href="/parcours" className="text-xs text-muted hover:text-text">Parcours</Link>}>Progression</SectionTitle>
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
    </div>
  );
}

function Row({ title, detail, href, cta, primary }: Action & { primary?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div className="min-w-0">
        <p className="truncate font-medium">{title}</p>
        <p className="mt-0.5 text-sm text-muted">{detail}</p>
      </div>
      <Link href={href} className={`${primary ? btn.primary : btn.secondary} shrink-0`}>
        {cta}
      </Link>
    </div>
  );
}
