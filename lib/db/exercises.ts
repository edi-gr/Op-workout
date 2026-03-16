import { createClient } from "@/lib/supabase/server";
import type { Exercise, ExerciseInsert, ExerciseUpdate } from "@/lib/types";

export async function getExercises(): Promise<Exercise[]> {
  const { supabase } = await createClient();
  const { data, error } = await supabase
    .from("exercises")
    .select("*")
    .order("name");

  if (error) throw new Error(`Failed to fetch exercises: ${error.message}`);
  return (data ?? []) as unknown as Exercise[];
}

export async function getExerciseById(id: string): Promise<Exercise | null> {
  const { supabase } = await createClient();
  const { data, error } = await supabase
    .from("exercises")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null;
    throw new Error(`Failed to fetch exercise: ${error.message}`);
  }
  return data as unknown as Exercise;
}

export async function searchExercises(
  query: string,
  filters?: { category?: string; type?: string }
): Promise<Exercise[]> {
  const { supabase } = await createClient();
  let q = supabase.from("exercises").select("*") as any;

  if (query) {
    q = q.ilike("name", `%${query}%`);
  }
  if (filters?.category) {
    q = q.eq("category", filters.category);
  }
  if (filters?.type) {
    q = q.eq("type", filters.type);
  }

  const { data, error } = await q.order("name").limit(50);
  if (error) throw new Error(`Failed to search exercises: ${error.message}`);
  return (data ?? []) as Exercise[];
}

export async function getRecentlyUsedExercises(limit = 10): Promise<Exercise[]> {
  const { supabase } = await createClient();

  const { data: recent, error: recentError } = await supabase
    .from("workout_exercises")
    .select("exercise_id, workout:workouts(date)")
    .order("created_at", { ascending: false })
    .limit(100);

  if (recentError)
    throw new Error(`Failed to fetch recent exercises: ${recentError.message}`);

  const recentAny = (recent ?? []) as any[];
  const seen = new Set<string>();
  const uniqueIds: string[] = [];
  for (const r of recentAny) {
    if (!seen.has(r.exercise_id)) {
      seen.add(r.exercise_id);
      uniqueIds.push(r.exercise_id);
    }
    if (uniqueIds.length >= limit) break;
  }

  if (uniqueIds.length === 0) return [];

  const { data, error } = await supabase
    .from("exercises")
    .select("*")
    .in("id", uniqueIds);

  if (error) throw new Error(`Failed to fetch exercises: ${error.message}`);

  const exercises = (data ?? []) as unknown as Exercise[];
  const map = new Map(exercises.map((e) => [e.id, e]));
  return uniqueIds.map((id) => map.get(id)!).filter(Boolean);
}

export async function createExercise(data: ExerciseInsert): Promise<Exercise> {
  const { supabase, userId } = await createClient();

  const { data: exercise, error } = await supabase
    .from("exercises")
    .insert({ ...data, user_id: userId, is_custom: true } as any)
    .select()
    .single();

  if (error) throw new Error(`Failed to create exercise: ${error.message}`);
  return exercise as unknown as Exercise;
}

export async function updateExercise(id: string, data: ExerciseUpdate): Promise<Exercise> {
  const { supabase } = await createClient();
  const { data: exercise, error } = await supabase
    .from("exercises")
    .update(data as any)
    .eq("id", id)
    .select()
    .single();

  if (error) throw new Error(`Failed to update exercise: ${error.message}`);
  return exercise as unknown as Exercise;
}

export async function deleteExercise(id: string): Promise<void> {
  const { supabase } = await createClient();
  const { error } = await supabase.from("exercises").delete().eq("id", id);
  if (error) throw new Error(`Failed to delete exercise: ${error.message}`);
}
