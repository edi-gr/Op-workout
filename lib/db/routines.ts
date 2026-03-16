import { createClient } from "@/lib/supabase/server";
import type {
  Routine,
  RoutineInsert,
  RoutineUpdate,
  RoutineWithExercises,
} from "@/lib/types";

export async function getRoutines(): Promise<Routine[]> {
  const { supabase } = await createClient();
  const { data, error } = await supabase
    .from("routines")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error) throw new Error(`Failed to fetch routines: ${error.message}`);
  return (data ?? []) as unknown as Routine[];
}

export async function getRoutineById(id: string): Promise<RoutineWithExercises | null> {
  const { supabase } = await createClient();
  const { data, error } = await supabase
    .from("routines")
    .select(`*, routine_exercises (*, exercise:exercises (*))`)
    .eq("id", id)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null;
    throw new Error(`Failed to fetch routine: ${error.message}`);
  }

  const result = data as any;
  if (result?.routine_exercises) {
    result.routine_exercises.sort((a: any, b: any) => a.display_order - b.display_order);
  }
  return result as RoutineWithExercises;
}

export async function createRoutine(data: RoutineInsert): Promise<Routine> {
  const { supabase, userId } = await createClient();

  const { data: routine, error } = await supabase
    .from("routines")
    .insert({ ...data, user_id: userId } as any)
    .select()
    .single();

  if (error) throw new Error(`Failed to create routine: ${error.message}`);
  return routine as unknown as Routine;
}

export async function updateRoutine(id: string, data: RoutineUpdate): Promise<Routine> {
  const { supabase } = await createClient();
  const { data: routine, error } = await supabase
    .from("routines")
    .update({ ...data, updated_at: new Date().toISOString() } as any)
    .eq("id", id)
    .select()
    .single();

  if (error) throw new Error(`Failed to update routine: ${error.message}`);
  return routine as unknown as Routine;
}

export async function deleteRoutine(id: string): Promise<void> {
  const { supabase } = await createClient();
  const { error } = await supabase.from("routines").delete().eq("id", id);
  if (error) throw new Error(`Failed to delete routine: ${error.message}`);
}
