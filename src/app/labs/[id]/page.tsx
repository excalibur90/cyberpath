import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LabView } from "@/components/LabView";
import { getLab, labs } from "@/data/labs";
import { PageSkeleton } from "@/components/Skeleton";

type Props = PageProps<"/labs/[id]">;

export function generateStaticParams() {
  return labs.map((l) => ({ id: l.id }));
}

export default function LabPage({ params }: Props) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Pick<Props, "params">) {
  const { id } = await params;
  if (!getLab(id)) notFound();
  return <LabView labId={id} />;
}
