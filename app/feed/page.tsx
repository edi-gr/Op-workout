import { getWorkouts } from "@/lib/db/workouts";
import { FeedList } from "@/components/feed/feed-list";

export default async function FeedPage() {
  let workouts: Awaited<ReturnType<typeof getWorkouts>> = [];
  try {
    workouts = await getWorkouts();
  } catch {
    workouts = [];
  }

  return (
    <div className="flex flex-col gap-5 px-4 pt-6 pb-24">
      <div>
        <h1 className="text-2xl font-black">Workouts</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Your training history</p>
      </div>
      <FeedList workouts={workouts} />
    </div>
  );
}
