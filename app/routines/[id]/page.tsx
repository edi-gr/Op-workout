import { notFound } from "next/navigation";
import { getRoutineById } from "@/lib/db/routines";
import { RoutineEditor } from "@/components/routines/routine-editor";

export default async function RoutineDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const routine = await getRoutineById(id);
  if (!routine) notFound();

  return <RoutineEditor routine={routine} />;
}
