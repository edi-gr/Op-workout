"use server";

import { searchExercises, getRecentlyUsedExercises } from "@/lib/db/exercises";
import { getLastSessionSets } from "@/lib/db/workout-exercises";
import { getRoutineById } from "@/lib/db/routines";
import type { Exercise, RoutineWithExercises } from "@/lib/types";

export async function searchExercisesAction(
  query: string,
  category?: string
): Promise<Exercise[]> {
  return searchExercises(query, { category });
}

export async function getRecentExercisesAction(): Promise<Exercise[]> {
  return getRecentlyUsedExercises(10);
}

export async function getLastSessionSetsAction(
  exerciseId: string
): Promise<{ set_number: number; reps: number; weight_kg: number | null }[]> {
  return getLastSessionSets(exerciseId);
}

export async function getRoutineExercisesAction(
  routineId: string
): Promise<RoutineWithExercises | null> {
  return getRoutineById(routineId);
}
