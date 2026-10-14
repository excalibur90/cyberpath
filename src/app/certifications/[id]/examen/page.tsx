import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ExamView } from "@/components/ExamView";
import { exams, getExam } from "@/data/exams";
import { PageSkeleton } from "@/components/Skeleton";

type Props = PageProps<"/certifications/[id]/examen">;

export function generateStaticParams() {
  return exams.map((e) => ({ id: e.certId }));
}

export default function ExamPage({ params }: Props) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Pick<Props, "params">) {
  const { id } = await params;
  if (!getExam(id)) notFound();
  return <ExamView certId={id} />;
}
