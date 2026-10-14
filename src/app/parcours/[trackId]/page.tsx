import { notFound } from "next/navigation";
import { Suspense } from "react";
import { TrackView } from "@/components/TrackView";
import { getTrack, tracks } from "@/data/tracks";
import { PageSkeleton } from "@/components/Skeleton";

type Props = PageProps<"/parcours/[trackId]">;

export function generateStaticParams() {
  return tracks.map((t) => ({ trackId: t.id }));
}

export default function TrackPage({ params }: Props) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Pick<Props, "params">) {
  const { trackId } = await params;
  if (!getTrack(trackId)) notFound();
  return <TrackView trackId={trackId} />;
}
