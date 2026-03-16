import { getRoutines } from "@/lib/db/routines";
import { RoutineList } from "@/components/routines/routine-list";

export default async function RoutinesPage() {
  let routines: Awaited<ReturnType<typeof getRoutines>> = [];
  try {
    routines = await getRoutines();
  } catch {
    routines = [];
  }

  return (
    <div className="flex flex-col gap-5 px-4 pt-6 pb-24">
      <div>
        <h1 className="text-2xl font-black">Routines</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Pre-built workout templates</p>
      </div>
      <RoutineList routines={routines} />
    </div>
  );
}
