import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ModuleView } from "@/components/ModuleView";
import { allModules, getTrack } from "@/data/tracks";

type Props = PageProps<"/parcours/[trackId]/[moduleId]">;

export function generateStaticParams() {
  return allModules.map(({ track, module }) => ({ trackId: track.id, moduleId: module.id }));
}

// Les paramètres d'URL sont lus sous un Suspense pour que la navigation reste instantanée.
export default function ModulePage({ params }: Props) {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Chargement…</p>}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Pick<Props, "params">) {
  const { trackId, moduleId } = await params;
  if (!getTrack(trackId)?.modules.some((m) => m.id === moduleId)) notFound();
  return <ModuleView moduleId={moduleId} />;
}
