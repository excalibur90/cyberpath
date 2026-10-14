import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ExamLink } from "@/components/ExamLink";
import { GoalButton } from "@/components/GoalButton";
import { Readiness } from "@/components/Readiness";
import { Rating, SectionTitle, btn } from "@/components/ui";
import { PRICES_CHECKED_ON, certifications, comparisons, flagships } from "@/data/certifications";
import { getTrack, tracks } from "@/data/tracks";
import { CERT_LEVEL_LABEL, EXAM_FORMAT_LABEL } from "@/lib/types";
import { PageSkeleton } from "@/components/Skeleton";

export function generateStaticParams() {
  return certifications.map((c) => ({ id: c.id }));
}

type Props = PageProps<"/certifications/[id]">;

export default function CertificationPage({ params }: Props) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Pick<Props, "params">) {
  const { id } = await params;
  const c = certifications.find((x) => x.id === id);
  if (!c) notFound();
  const related = comparisons.filter((cmp) => cmp.certIds.includes(c.id));
  const flagship = flagships.find((f) => f.certId === c.id);
  const relatedTracks = tracks.filter((t) => c.tracks.includes(t.id));

  const facts = [
    { label: "Examen", value: c.exam },
    { label: "Prérequis", value: c.prerequisites },
    { label: "Renouvellement", value: c.renewal },
    { label: "Temps de préparation", value: c.prepWeeks },
    { label: "Pour qui", value: c.forWhom },
  ];

  const link = "text-text underline decoration-border underline-offset-4 hover:decoration-text";

  return (
    <div className="animate-fade">
      <nav className="mb-6 text-xs text-muted">
        <Link href="/certifications" className="hover:text-text">Certifications</Link>
      </nav>
      <header className="mb-10">
        <p className="text-xs text-muted">
          {c.vendor} · {CERT_LEVEL_LABEL[c.level]} · {EXAM_FORMAT_LABEL[c.format]}
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">{c.name}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{c.why}</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <GoalButton certId={c.id} />
          <ExamLink certId={c.id} />
          <a href={c.url} target="_blank" rel="noopener noreferrer" className={btn.secondary}>
            Site officiel ↗
          </a>
        </div>
      </header>

      {flagship && (
        <p className="mb-10 border-l-2 border-accent pl-3 text-sm leading-relaxed">
          <span className="font-medium">Cible du parcours {getTrack(flagship.trackId)!.title.split(" –")[0]}. </span>
          <span className="text-muted">{flagship.why}</span>
        </p>
      )}

      {c.status && <p className="mb-10 border-l-2 border-warning pl-3 text-sm text-muted">{c.status}</p>}

      <Readiness certId={c.id} />

      <section className="mb-14 grid gap-10 sm:grid-cols-2">
        <div>
          <p className="text-xs text-muted">Prix · {PRICES_CHECKED_ON}</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight">{c.priceDisplay}</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">{c.priceNote}</p>
        </div>
        <div className="flex flex-col gap-2.5 self-start">
          <Rating value={c.demand} label="Demande sur le marché" />
          <Rating value={c.recognitionIntl} label="Reconnaissance internationale" />
          <Rating value={c.recognitionFr} label="Reconnaissance en France" />
          <Rating value={c.handsOn} label="Côté pratique" />
          <Rating value={c.difficulty} label="Difficulté" />
        </div>
      </section>

      <dl className="mb-14 divide-y divide-border border-y border-border">
        {facts.map((f) => (
          <div key={f.label} className="grid gap-1 py-4 sm:grid-cols-[11rem_1fr] sm:gap-6">
            <dt className="text-sm text-muted">{f.label}</dt>
            <dd className="text-sm leading-relaxed">{f.value}</dd>
          </div>
        ))}
      </dl>

      <section className="mb-14 grid gap-10 sm:grid-cols-2">
        <div>
          <SectionTitle>Points forts</SectionTitle>
          <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm marker:text-success">
            {c.pros.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
        <div>
          <SectionTitle>Limites</SectionTitle>
          <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm marker:text-danger">
            {c.cons.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mb-14">
          <SectionTitle>Comparée avec</SectionTitle>
          <ul className="divide-y divide-border border-y border-border">
            {related.map((cmp) => (
              <li key={cmp.id} className="py-4">
                <p className="text-sm font-medium">{cmp.title}</p>
                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">{cmp.verdict}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {relatedTracks.length > 0 && (
        <p className="text-sm text-muted">
          Se préparer :{" "}
          {relatedTracks.map((t, i) => (
            <span key={t.id}>
              {i > 0 && " · "}
              <Link href={`/parcours/${t.id}`} className={link}>{t.title}</Link>
            </span>
          ))}
        </p>
      )}
    </div>
  );
}
