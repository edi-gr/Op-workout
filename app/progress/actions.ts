"use server";

import { createClient } from "@/lib/supabase/server";
import { subDays } from "date-fns";

export type ChartDataPoint = { date: string; value: number };
export type PieDataPoint = { name: string; value: number };

export async function getVolumeOverTime(
  days: number | null,
  exerciseId?: string
): Promise<ChartDataPoint[]> {
  const { supabase } = await createClient();
  let q = supabase
    .from("workouts")
    .select("id, date, workout_exercises(exercise_id, sets(weight_kg, reps))")
    .order("date");

  if (days) {
    q = q.gte("date", subDays(new Date(), days).toISOString());
  }

  const { data } = await q;
  if (!data) return [];

  return (data as any[]).map((w) => {
    let vol = 0;
    for (const we of w.workout_exercises || []) {
      if (exerciseId && we.exercise_id !== exerciseId) continue;
      for (const s of we.sets || []) {
        vol += (s.weight_kg ?? 0) * s.reps;
      }
    }
    return { date: w.date, value: Math.round(vol) };
  });
}

export async function getMaxWeightOverTime(
  days: number | null,
  exerciseId: string
): Promise<ChartDataPoint[]> {
  const { supabase } = await createClient();
  let q = supabase
    .from("workouts")
    .select("date, workout_exercises!inner(exercise_id, sets(weight_kg))")
    .eq("workout_exercises.exercise_id", exerciseId)
    .order("date");

  if (days) {
    q = q.gte("date", subDays(new Date(), days).toISOString());
  }

  const { data } = await q;
  if (!data) return [];

  return (data as any[]).map((w) => {
    let max = 0;
    for (const we of w.workout_exercises || []) {
      for (const s of we.sets || []) {
        if ((s.weight_kg ?? 0) > max) max = s.weight_kg;
      }
    }
    return { date: w.date, value: max };
  });
}

export async function getBodyWeightOverTime(
  days: number | null
): Promise<ChartDataPoint[]> {
  const { supabase } = await createClient();
  let q = supabase
    .from("body_measurements")
    .select("date, weight_kg")
    .order("date");

  if (days) {
    q = q.gte("date", subDays(new Date(), days).toISOString().split("T")[0]);
  }

  const { data } = await q;
  if (!data) return [];

  return (data as { date: string; weight_kg: number }[]).map((m) => ({ date: m.date, value: m.weight_kg }));
}

export async function getWorkoutsPerWeek(
  days: number | null
): Promise<ChartDataPoint[]> {
  const { supabase } = await createClient();
  let q = supabase.from("workouts").select("date").order("date");

  if (days) {
    q = q.gte("date", subDays(new Date(), days).toISOString());
  }

  const { data } = await q;
  if (!data) return [];

  const weekMap = new Map<string, number>();
  for (const w of data as any[]) {
    const d = new Date(w.date);
    const weekStart = new Date(d);
    weekStart.setDate(d.getDate() - d.getDay());
    const key = weekStart.toISOString().split("T")[0];
    weekMap.set(key, (weekMap.get(key) ?? 0) + 1);
  }

  return Array.from(weekMap.entries())
    .map(([date, value]) => ({ date, value }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export async function getMuscleGroupFrequency(
  days: number | null
): Promise<PieDataPoint[]> {
  const { supabase } = await createClient();
  let q = supabase
    .from("workouts")
    .select("workout_exercises(exercise:exercises(primary_muscle), sets(id))");

  if (days) {
    q = q.gte("date", subDays(new Date(), days).toISOString());
  }

  const { data } = await q;
  if (!data) return [];

  const muscleMap = new Map<string, number>();
  for (const w of data as any[]) {
    for (const we of w.workout_exercises || []) {
      const muscle = we.exercise?.primary_muscle;
      if (muscle) {
        muscleMap.set(muscle, (muscleMap.get(muscle) ?? 0) + (we.sets?.length ?? 0));
      }
    }
  }

  return Array.from(muscleMap.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

export async function getExercisesForCharts(): Promise<
  { id: string; name: string }[]
> {
  const { supabase } = await createClient();

  // Get exercises the user has actually logged
  const { data } = await supabase
    .from("workout_exercises")
    .select("exercise_id, exercise:exercises(id, name)")
    .order("created_at", { ascending: false })
    .limit(200);

  if (!data) return [];

  const seen = new Set<string>();
  const result: { id: string; name: string }[] = [];
  for (const d of data as any[]) {
    if (!seen.has(d.exercise_id) && d.exercise) {
      seen.add(d.exercise_id);
      result.push({ id: d.exercise.id, name: d.exercise.name });
    }
  }
  return result;
}
