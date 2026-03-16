import { notFound } from "next/navigation";
import { getWorkoutById } from "@/lib/db/workouts";
import { WorkoutDetail } from "@/components/feed/workout-detail";

export default async function WorkoutDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const workout = await getWorkoutById(id);
  if (!workout) notFound();

  return (
    <div className="px-4 pt-6 pb-24">
      <WorkoutDetail workout={workout} />
    </div>
  );
}
