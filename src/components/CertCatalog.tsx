"use client";

import { ArrowRight, ClipboardCheck } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ChatPanel } from "@/components/ChatPanel";
import { GoalButton } from "@/components/GoalButton";
import { useProgress } from "@/components/ProgressProvider";
import { ProgressBar, SectionTitle, btn } from "@/components/ui";
import { Bar, TrackIcon, trackVars } from "@/components/visual";
import { PRICES_CHECKED_ON, budgetTips, certifications, comparisons, flagships, market } from "@/data/certifications";
import { getExam } from "@/data/exams";
import { getTrack, tracks } from "@/data/tracks";
import { CERT_LEVEL_LABEL, EXAM_FORMAT_LABEL, type CertLevel, type Certification } from "@/lib/types";

const BUDGETS = [
  { value: Infinity, label: "Tous les budgets" },
  { value: 0, label: "Gratuit" },
  { value: 200, label: "Jusqu'à 200 $" },
  { value: 500, label: "Jusqu'à 500 $" },
  { value: 1000, label: "Jusqu'à 1 000 $" },
];

const SORTS = {
  demand: { label: "Trier par demande sur le marché", fn: (a: Certification, b: Certification) => b.demand - a.demand || b.recognitionIntl - a.recognitionIntl },
  level: { label: "Trier par niveau", fn: (a: Certification, b: Certification) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level] },
  price: { label: "Trier par prix", fn: (a: Certification, b: Certification) => a.priceUsd - b.priceUsd },
  intl: { label: "Trier par reconnaissance internationale", fn: (a: Certification, b: Certification) => b.recognitionIntl - a.recognitionIntl },
  fr: { label: "Trier par reconnaissance en France", fn: (a: Certification, b: Certification) => b.recognitionFr - a.recognitionFr },
  handsOn: { label: "Trier par côté pratique", fn: (a: Certification, b: Certification) => b.handsOn - a.handsOn },
};

const certById = (id: string) => certifications.find((c) => c.id === id)!;
const LEVEL_ORDER: Record<CertLevel, number> = { entree: 0, intermediaire: 1, avance: 2, expert: 3 };

/** Couleur par niveau de certification, du plus accessible au plus exigeant. */
const LEVEL_COLOR: Record<CertLevel, string> = {
  entree: "var(--success)",
  intermediaire: "var(--t-cloud)",
  avance: "var(--t-grc)",
  expert: "var(--t-fondamentaux)",
};

/** Jauge de 1 à 5, en petits segments. */
function Meter({ value, label }: { value: number; label: string }) {
  return (
    <span className="flex items-center gap-2" title={`${label} : ${value}/5`}>
      <span className="w-20 text-muted sm:w-auto">{label}</span>
      <span className="flex gap-0.5" aria-label={`${value} sur 5`}>
        {[1, 2, 3, 4, 5].map((i) => (
          <span key={i} className={`h-1.5 w-3 rounded-full ${i <= value ? "bg-text" : "bg-surface-2"}`} />
        ))}
      </span>
    </span>
  );
}

const select = "select-plain cursor-pointer py-1 text-sm text-muted outline-none hover:text-text";
const link = "text-text underline decoration-border underline-offset-4 hover:decoration-text";

export function CertCatalog() {
  const [track, setTrack] = useState("all");
  const [level, setLevel] = useState<"all" | CertLevel>("all");
  const [budget, setBudget] = useState(Infinity);
  const [practicalOnly, setPracticalOnly] = useState(false);
  const [sort, setSort] = useState<keyof typeof SORTS>("demand");
  const [compare, setCompare] = useState<string[]>([]);

  const list = useMemo(
    () =>
      certifications
        .filter((c) => track === "all" || c.tracks.includes(track))
        .filter((c) => level === "all" || c.level === level)
        .filter((c) => c.priceUsd <= budget)
        .filter((c) => !practicalOnly || c.format === "pratique")
        .sort(SORTS[sort].fn),
    [track, level, budget, practicalOnly, sort],
  );

  const toggleCompare = (id: string) =>
    setCompare((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length >= 3 ? c : [...c, id]));
  const compared = compare.map((id) => certifications.find((c) => c.id === id)!);
  const { progress } = useProgress();
  const goals = certifications.filter((c) => progress.certGoals.includes(c.id));

  return (
    <div className="flex flex-col gap-20">
      <section>
        <SectionTitle>Ta cible, parcours par parcours</SectionTitle>
        <p className="mb-6 max-w-2xl text-sm text-muted">
          Une certification à viser par parcours, reconnue à l&apos;international, et l&apos;objectif de carrière qui vient ensuite.
        </p>
        <ul className="grid gap-3 sm:grid-cols-2">
          {flagships.map((f) => {
            const t = getTrack(f.trackId)!;
            const c = certById(f.certId);
            const alt = f.alternative && certById(f.alternative.certId);
            const next = certById(f.horizon.certId);
            const done = t.modules.filter((m) => progress.modules[m.id]?.status === "valide").length;
            return (
              <li key={f.trackId} style={trackVars(t.id)} className="flex flex-col rounded-2xl border border-border p-5 transition-colors hover:border-[var(--tc)]">
                <div className="flex items-center gap-3">
                  <TrackIcon trackId={t.id} size={32} />
                  <p className="text-xs text-muted">{t.title.split(" –")[0]}</p>
                </div>
                <Link href={`/certifications/${c.id}`} className="mt-3 text-lg font-semibold leading-snug tracking-tight hover:text-[var(--tc)]">
                  {c.name}
                </Link>
                <p className="mt-1 text-xs text-muted">
                  {c.priceDisplay} · préparation {c.prepWeeks}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted">{f.why}</p>
                {alt && (
                  <p className="mt-2 text-xs text-muted">
                    Alternative :{" "}
                    <Link href={`/certifications/${alt.id}`} className={link}>{alt.name}</Link>, {f.alternative!.when}.
                  </p>
                )}
                <div className="mt-4 border-t border-border pt-3 text-xs">
                  <p>
                    <span className="text-muted">Ensuite : </span>
                    <Link href={`/certifications/${next.id}`} className={link}>{next.name}</Link>
                  </p>
                  <p className="mt-1 leading-relaxed text-muted">{f.horizon.why}</p>
                </div>
                <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-4 text-xs">
                  <span className="flex min-w-36 flex-1 flex-col gap-1.5 text-muted">
                    {done}/{t.modules.length} modules du parcours validés
                    <Bar value={(done / t.modules.length) * 100} color="var(--tc)" />
                  </span>
                  <GoalButton certId={c.id} compact />
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {goals.length > 0 && (
        <section>
          <SectionTitle>Mes objectifs</SectionTitle>
          <ul className="divide-y divide-border border-y border-border">
            {goals.map((c) => {
              const mods = tracks.filter((t) => c.tracks.includes(t.id)).flatMap((t) => t.modules);
              const done = mods.filter((m) => progress.modules[m.id]?.status === "valide").length;
              return (
                <li key={c.id} className="grid gap-3 py-4 sm:grid-cols-[1fr_14rem] sm:items-center sm:gap-10">
                  <div>
                    <Link href={`/certifications/${c.id}`} className="font-medium hover:text-accent">{c.name}</Link>
                    <p className="mt-0.5 text-xs text-muted">
                      {c.priceDisplay} · préparation {c.prepWeeks}
                    </p>
                  </div>
                  <ProgressBar value={mods.length ? (done / mods.length) * 100 : 0} label={`${done}/${mods.length} modules liés validés`} />
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-border pb-3">
          <select aria-label="Parcours" value={track} onChange={(e) => setTrack(e.target.value)} className={select}>
            <option value="all">Tous les parcours</option>
            {tracks.map((t) => (
              <option key={t.id} value={t.id}>{t.title}</option>
            ))}
          </select>
          <select aria-label="Niveau" value={level} onChange={(e) => setLevel(e.target.value as typeof level)} className={select}>
            <option value="all">Tous les niveaux</option>
            {Object.entries(CERT_LEVEL_LABEL).map(([id, label]) => (
              <option key={id} value={id}>{label}</option>
            ))}
          </select>
          <select aria-label="Budget" value={String(budget)} onChange={(e) => setBudget(Number(e.target.value))} className={select}>
            {BUDGETS.map((b) => (
              <option key={b.label} value={String(b.value)}>{b.label}</option>
            ))}
          </select>
          <select aria-label="Tri" value={sort} onChange={(e) => setSort(e.target.value as keyof typeof SORTS)} className={select}>
            {Object.entries(SORTS).map(([id, s]) => (
              <option key={id} value={id}>{s.label}</option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-sm text-muted">
            <input type="checkbox" checked={practicalOnly} onChange={(e) => setPracticalOnly(e.target.checked)} className="accent-[var(--text)]" />
            Examens pratiques
          </label>
        </div>
        <p className="mt-3 text-xs text-muted">
          {list.length} certifications · coche « Comparer » sur 2 ou 3 certifications · prix relevés en {PRICES_CHECKED_ON}, à vérifier sur le site officiel
          avant d&apos;acheter
        </p>

        <ul className="mt-6 grid gap-3">
          {list.map((c) => {
            const best = progress.exams[c.id]?.length ? Math.max(...progress.exams[c.id].map((a) => a.score)) : null;
            const checked = compare.includes(c.id);
            return (
              <li
                key={c.id}
                style={{ "--lc": LEVEL_COLOR[c.level] } as React.CSSProperties}
                className={`rounded-2xl border p-5 transition-colors ${checked ? "border-text" : "border-border hover:border-[color-mix(in_oklab,var(--lc)_45%,var(--border))]"}`}
              >
                <div className="flex items-start gap-4">
                  <span
                    className="grid size-11 shrink-0 place-items-center rounded-xl bg-[color-mix(in_oklab,var(--lc)_14%,transparent)] text-xs font-bold tracking-tight text-[var(--lc)]"
                    aria-hidden
                  >
                    {c.vendor.replace(/[^A-Za-z0-9]/g, "").slice(0, 4).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
                      <Link href={`/certifications/${c.id}`} className="font-semibold leading-snug hover:text-accent">
                        {c.name}
                      </Link>
                      <span className="shrink-0 self-start rounded-full bg-surface-2 px-2.5 py-0.5 text-sm font-medium tabular-nums">{c.priceDisplay}</span>
                    </div>
                    <p className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-muted">
                      <span className="font-medium text-[var(--lc)]">{CERT_LEVEL_LABEL[c.level]}</span>· {c.vendor} · {EXAM_FORMAT_LABEL[c.format]}
                      {flagships
                        .filter((f) => f.certId === c.id)
                        .map((f) => (
                          <span key={f.trackId} style={trackVars(f.trackId)} className="rounded-full bg-[color-mix(in_oklab,var(--tc)_14%,transparent)] px-2 py-0.5 font-medium text-[var(--tc)]">
                            Cible {getTrack(f.trackId)!.title.split(" –")[0]}
                          </span>
                        ))}
                    </p>
                    <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-muted">{c.why}</p>
                    {c.status && <p className="mt-2 text-xs text-warning">{c.status}</p>}
                    <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs">
                      <Meter value={c.demand} label="Demande" />
                      <Meter value={c.recognitionIntl} label="International" />
                      <Meter value={c.recognitionFr} label="France" />
                      <Meter value={c.handsOn} label="Pratique" />
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-3 text-xs text-muted">
                      <Link href={`/certifications/${c.id}`} className="flex items-center gap-1 font-medium text-text hover:text-accent">
                        Détails <ArrowRight size={13} />
                      </Link>
                      {getExam(c.id) && (
                        <Link href={`/certifications/${c.id}/examen`} className="flex items-center gap-1 hover:text-text">
                          <ClipboardCheck size={13} /> Examen blanc{best !== null ? ` · ${best} %` : ""}
                        </Link>
                      )}
                      <GoalButton certId={c.id} compact />
                      <label className="ml-auto flex cursor-pointer items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={!checked && compare.length >= 3}
                          onChange={() => toggleCompare(c.id)}
                          className="accent-[var(--text)]"
                        />
                        Comparer
                      </label>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {compared.length >= 2 && <CompareTable certs={compared} onClear={() => setCompare([])} />}

      <MarketSection />

      <section>
        <SectionTitle>Analyses comparatives</SectionTitle>
        <ul className="divide-y divide-border border-y border-border">
          {comparisons.map((cmp) => (
            <li key={cmp.id}>
              <details className="group py-5">
                <summary className="flex cursor-pointer list-none items-baseline justify-between gap-3">
                  <span>
                    <span className="font-medium">{cmp.title}</span>
                    <span className="mt-0.5 block text-sm text-muted">{cmp.question}</span>
                  </span>
                  <span className="text-muted transition-transform group-open:rotate-90" aria-hidden>
                    ›
                  </span>
                </summary>
                <div className="mt-5 max-w-2xl">
                  <p className="text-xs text-muted">
                    {cmp.certIds.map((id, i) => {
                      const c = certifications.find((x) => x.id === id)!;
                      return (
                        <span key={id}>
                          {i > 0 && " · "}
                          <Link href={`/certifications/${id}`} className="hover:text-text">{c.name}</Link>
                        </span>
                      );
                    })}
                  </p>
                  <ul className="mt-4 flex list-disc flex-col gap-2 pl-5 text-sm leading-relaxed marker:text-muted">
                    {cmp.analysis.map((a) => (
                      <li key={a}>{a}</li>
                    ))}
                  </ul>
                  <p className="mt-5 border-l-2 border-accent pl-3 text-sm leading-relaxed">
                    <span className="font-medium">Verdict. </span>
                    {cmp.verdict}
                  </p>
                </div>
              </details>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <SectionTitle>Payer moins cher</SectionTitle>
        <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
          {budgetTips.map((t) => (
            <div key={t.title}>
              <dt className="text-sm font-medium">{t.title}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-muted">{t.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <SectionTitle>Conseiller</SectionTitle>
        <p className="mb-6 max-w-2xl text-sm text-muted">
          Il connaît ta progression, tes objectifs et tout le catalogue. Demande-lui un plan adapté à ton budget et au métier visé.
        </p>
        <ChatPanel
          kind="advisor"
          suggestions={[
            "Je vise un poste d'analyste SOC en France avec 500 € de budget : quel plan sur 12 mois ?",
            "Je veux devenir consultant GRC : par quoi commencer en sortie de Master 2 ?",
            "Security+ ou BTL1 en premier, vu ma progression actuelle ?",
          ]}
        />
      </section>
    </div>
  );
}

/** Ce que demande le marché, à l'international : classement des offres, tendances, métiers du référentiel européen. */
function MarketSection() {
  const max = Math.max(...market.ranking.map((r) => r.offers));
  return (
    <section>
      <SectionTitle>Le marché</SectionTitle>
      <p className="mb-8 max-w-2xl text-sm text-muted">
        Ce que demandent vraiment les offres, au-delà de la France. Relevé en {market.checkedOn} ; les sources sont en bas de section.
      </p>

      <div className="max-w-2xl">
        <h3 className="text-sm font-medium">Les certifications les plus citées dans les offres</h3>
        <ul className="mt-4 flex flex-col gap-3">
          {market.ranking.map((r) => (
            <li key={r.label} className="grid grid-cols-[8.5rem_1fr_4.5rem] items-center gap-3 text-sm sm:grid-cols-[11rem_1fr_5rem]">
              {r.certId ? (
                <Link href={`/certifications/${r.certId}`} className="truncate hover:text-accent">{r.label}</Link>
              ) : (
                <span className="truncate">{r.label}</span>
              )}
              <Bar value={(r.offers / max) * 100} />
              <span className="text-right tabular-nums text-muted">{r.offers.toLocaleString("fr-FR")}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs leading-relaxed text-muted">{market.rankingNote}</p>
      </div>

      <div className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2">
        {market.sections.map((s) => (
          <div key={s.title}>
            <h3 className="text-sm font-medium">{s.title}</h3>
            {s.intro && <p className="mt-1 text-sm text-muted">{s.intro}</p>}
            <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 text-sm leading-relaxed marker:text-muted">
              {s.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-12">
        <h3 className="text-sm font-medium">Les métiers, selon le référentiel européen</h3>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          L&apos;ENISA décrit 12 profils de métiers communs à toute l&apos;Europe (ECSF). Ceux auxquels préparent tes parcours :
        </p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-3">
          {market.roles.map((r) => {
            const t = getTrack(r.trackId)!;
            return (
              <li key={r.trackId} style={trackVars(t.id)} className="rounded-2xl border border-border p-4">
                <div className="flex items-center gap-2.5">
                  <TrackIcon trackId={t.id} size={28} />
                  <p className="text-sm font-medium">{t.title.split(" –")[0]}</p>
                </div>
                <ul className="mt-3 flex flex-col gap-1 text-sm text-muted">
                  {r.profiles.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      </div>

      <p className="mt-10 text-xs leading-relaxed text-muted">
        Sources :{" "}
        {market.sources.map((s, i) => (
          <span key={s.url}>
            {i > 0 && " · "}
            <a href={s.url} target="_blank" rel="noopener noreferrer" className={link}>{s.label}</a>
          </span>
        ))}
        . Les notes « Demande » du catalogue sont des appréciations indicatives fondées sur ces données.
      </p>
    </section>
  );
}

function CompareTable({ certs, onClear }: { certs: Certification[]; onClear: () => void }) {
  const rows: { label: string; render: (c: Certification) => React.ReactNode }[] = [
    { label: "Éditeur", render: (c) => c.vendor },
    { label: "Niveau", render: (c) => CERT_LEVEL_LABEL[c.level] },
    { label: "Prix", render: (c) => <span className="font-medium">{c.priceDisplay}</span> },
    { label: "Ce que couvre le prix", render: (c) => c.priceNote },
    { label: "Examen", render: (c) => c.exam },
    { label: "Prérequis", render: (c) => c.prerequisites },
    { label: "Renouvellement", render: (c) => c.renewal },
    { label: "Préparation", render: (c) => c.prepWeeks },
    { label: "Demande sur le marché", render: (c) => `${c.demand}/5` },
    { label: "Reconnaissance internationale", render: (c) => `${c.recognitionIntl}/5` },
    { label: "Reconnaissance France", render: (c) => `${c.recognitionFr}/5` },
    { label: "Côté pratique", render: (c) => `${c.handsOn}/5` },
    { label: "Difficulté", render: (c) => `${c.difficulty}/5` },
    { label: "Pour qui", render: (c) => c.forWhom },
    { label: "Points forts", render: (c) => c.pros.join(" · ") },
    { label: "Limites", render: (c) => c.cons.join(" · ") },
  ];
  return (
    <section className="animate-fade">
      <SectionTitle action={<button onClick={onClear} className={btn.ghost}>Vider</button>}>Comparaison</SectionTitle>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="w-44 py-3 pr-4" />
              {certs.map((c) => (
                <th key={c.id} className="py-3 pr-4 align-top font-medium">
                  <Link href={`/certifications/${c.id}`} className={link}>{c.name}</Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} className="border-b border-border">
                <th scope="row" className="py-3 pr-4 align-top text-xs font-normal text-muted">{r.label}</th>
                {certs.map((c) => (
                  <td key={c.id} className="py-3 pr-4 align-top leading-relaxed">{r.render(c)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
