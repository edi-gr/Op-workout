import { createClient } from "@/lib/supabase/server";
import type { WorkoutExercise, WorkoutExerciseInsert } from "@/lib/types";

export async function createWorkoutExercise(data: WorkoutExerciseInsert): Promise<WorkoutExercise> {
  const { supabase } = await createClient();
  const { data: we, error } = await supabase
    .from("workout_exercises")
    .insert(data as any)
    .select()
    .single();

  if (error) throw new Error(`Failed to create workout exercise: ${error.message}`);
  return we as unknown as WorkoutExercise;
}

export async function createWorkoutExercisesBatch(items: WorkoutExerciseInsert[]): Promise<WorkoutExercise[]> {
  if (items.length === 0) return [];
  const { supabase } = await createClient();
  const { data, error } = await supabase
    .from("workout_exercises")
    .insert(items as any)
    .select();

  if (error) throw new Error(`Failed to create workout exercises: ${error.message}`);
  return (data ?? []) as unknown as WorkoutExercise[];
}

export async function deleteWorkoutExercise(id: string): Promise<void> {
  const { supabase } = await createClient();
  const { error } = await supabase.from("workout_exercises").delete().eq("id", id);
  if (error) throw new Error(`Failed to delete workout exercise: ${error.message}`);
}

export async function deleteWorkoutExercisesByWorkout(workoutId: string): Promise<void> {
  const { supabase } = await createClient();
  const { error } = await supabase
    .from("workout_exercises")
    .delete()
    .eq("workout_id", workoutId);
  if (error) throw new Error(`Failed to delete workout exercises: ${error.message}`);
}

export async function reorderWorkoutExercises(updates: { id: string; display_order: number }[]): Promise<void> {
  const { supabase } = await createClient();
  for (const u of updates) {
    const { error } = await supabase
      .from("workout_exercises")
      .update({ display_order: u.display_order } as any)
      .eq("id", u.id);
    if (error) throw new Error(`Failed to reorder workout exercises: ${error.message}`);
  }
}

export async function getLastSessionSets(
  exerciseId: string
): Promise<{ set_number: number; reps: number; weight_kg: number | null }[]> {
  const { supabase } = await createClient();

  const { data: lastWe, error: weError } = await supabase
    .from("workout_exercises")
    .select("id, workout:workouts(date)")
    .eq("exercise_id", exerciseId)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  if (weError || !lastWe) return [];
  const weAny = lastWe as any;

  const { data: sets, error: setsError } = await supabase
    .from("sets")
    .select("set_number, reps, weight_kg")
    .eq("workout_exercise_id", weAny.id)
    .order("set_number");

  if (setsError) return [];
  return (sets ?? []) as { set_number: number; reps: number; weight_kg: number | null }[];
}
