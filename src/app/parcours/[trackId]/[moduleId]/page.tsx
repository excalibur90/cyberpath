import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ModuleView } from "@/components/ModuleView";
import { allModules, getTrack } from "@/data/tracks";

type Props = PageProps<"/parcours/[trackId]/[moduleId]">;

export function generateStaticParams() {
  return allModules.map(({ track, module }) => ({ trackId: track.id, moduleId: module.id }));
}

// Les paramètres d'URL sont lus sous un Suspense pour que la navigation reste instantanée.
export default function ModulePage({ params, searchParams }: Props) {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Chargement…</p>}>
      <Content params={params} searchParams={searchParams} />
    </Suspense>
  );
}

/** `?etape=1..5` ouvre directement une étape, `?express=1` le test express (liens depuis « Aujourd'hui »). */
async function Content({ params, searchParams }: Pick<Props, "params" | "searchParams">) {
  const { trackId, moduleId } = await params;
  if (!getTrack(trackId)?.modules.some((m) => m.id === moduleId)) notFound();
  const query = await searchParams;
  const step = Number(query.etape);
  const initialStep = Number.isInteger(step) && step >= 1 && step <= 5 ? step - 1 : undefined;
  return <ModuleView moduleId={moduleId} initialStep={initialStep} initialExpress={query.express === "1"} />;
}
