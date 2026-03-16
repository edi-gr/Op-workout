import { createClient } from "@/lib/supabase/server";
import type {
  Workout,
  WorkoutInsert,
  WorkoutUpdate,
  WorkoutWithDetails,
} from "@/lib/types";

export async function getWorkouts(limit = 50): Promise<Workout[]> {
  const { supabase } = await createClient();
  const { data, error } = await supabase
    .from("workouts")
    .select("*")
    .order("date", { ascending: false })
    .limit(limit);

  if (error) throw new Error(`Failed to fetch workouts: ${error.message}`);
  return (data ?? []) as unknown as Workout[];
}

export async function getWorkoutById(
  id: string
): Promise<WorkoutWithDetails | null> {
  const { supabase } = await createClient();
  const { data, error } = await supabase
    .from("workouts")
    .select(`*, workout_exercises (*, exercise:exercises (*), sets (*))`)
    .eq("id", id)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null;
    throw new Error(`Failed to fetch workout: ${error.message}`);
  }

  const result = data as any;
  if (result?.workout_exercises) {
    result.workout_exercises.sort(
      (a: any, b: any) => a.display_order - b.display_order
    );
    for (const we of result.workout_exercises) {
      if (we.sets) {
        we.sets.sort((a: any, b: any) => a.set_number - b.set_number);
      }
    }
  }

  return result as WorkoutWithDetails;
}

export async function createWorkout(data: WorkoutInsert): Promise<Workout> {
  const { supabase, userId } = await createClient();

  const { data: workout, error } = await supabase
    .from("workouts")
    .insert({ ...data, user_id: userId } as any)
    .select()
    .single();

  if (error) throw new Error(`Failed to create workout: ${error.message}`);
  return workout as unknown as Workout;
}

export async function updateWorkout(
  id: string,
  data: WorkoutUpdate
): Promise<Workout> {
  const { supabase } = await createClient();
  const { data: workout, error } = await supabase
    .from("workouts")
    .update({ ...data, updated_at: new Date().toISOString() } as any)
    .eq("id", id)
    .select()
    .single();

  if (error) throw new Error(`Failed to update workout: ${error.message}`);
  return workout as unknown as Workout;
}

export async function deleteWorkout(id: string): Promise<void> {
  const { supabase } = await createClient();
  const { error } = await supabase.from("workouts").delete().eq("id", id);
  if (error) throw new Error(`Failed to delete workout: ${error.message}`);
}

export async function getWorkoutDates(): Promise<string[]> {
  const { supabase } = await createClient();
  const { data, error } = await supabase
    .from("workouts")
    .select("date")
    .order("date", { ascending: false });

  if (error) throw new Error(`Failed to fetch workout dates: ${error.message}`);
  return ((data ?? []) as any[]).map((w: any) => w.date);
}
