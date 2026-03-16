import { createClient } from "@/lib/supabase/server";
import type { RoutineExercise, RoutineExerciseInsert } from "@/lib/types";

export async function createRoutineExercise(data: RoutineExerciseInsert): Promise<RoutineExercise> {
  const { supabase } = await createClient();
  const { data: re, error } = await supabase
    .from("routine_exercises")
    .insert(data as any)
    .select()
    .single();

  if (error) throw new Error(`Failed to create routine exercise: ${error.message}`);
  return re as unknown as RoutineExercise;
}

export async function createRoutineExercisesBatch(items: RoutineExerciseInsert[]): Promise<RoutineExercise[]> {
  if (items.length === 0) return [];
  const { supabase } = await createClient();
  const { data, error } = await supabase
    .from("routine_exercises")
    .insert(items as any)
    .select();

  if (error) throw new Error(`Failed to create routine exercises: ${error.message}`);
  return (data ?? []) as unknown as RoutineExercise[];
}

export async function deleteRoutineExercise(id: string): Promise<void> {
  const { supabase } = await createClient();
  const { error } = await supabase.from("routine_exercises").delete().eq("id", id);
  if (error) throw new Error(`Failed to delete routine exercise: ${error.message}`);
}

export async function reorderRoutineExercises(updates: { id: string; display_order: number }[]): Promise<void> {
  const { supabase } = await createClient();
  for (const u of updates) {
    const { error } = await supabase
      .from("routine_exercises")
      .update({ display_order: u.display_order } as any)
      .eq("id", u.id);
    if (error) throw new Error(`Failed to reorder routine exercises: ${error.message}`);
  }
}

export async function deleteRoutineExercisesByRoutine(routineId: string): Promise<void> {
  const { supabase } = await createClient();
  const { error } = await supabase.from("routine_exercises").delete().eq("routine_id", routineId);
  if (error) throw new Error(`Failed to delete routine exercises: ${error.message}`);
}
