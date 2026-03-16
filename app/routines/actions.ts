"use server";

import { revalidatePath } from "next/cache";
import { createRoutine, deleteRoutine, updateRoutine } from "@/lib/db/routines";
import {
  createRoutineExercisesBatch,
  deleteRoutineExercisesByRoutine,
} from "@/lib/db/routine-exercises";

type RoutineExercisePayload = {
  exercise_id: string;
  display_order: number;
  default_sets: number;
};

export async function createRoutineAction(
  name: string,
  notes: string | null,
  exercises: RoutineExercisePayload[]
): Promise<string> {
  const routine = await createRoutine({ name, notes });

  if (exercises.length > 0) {
    await createRoutineExercisesBatch(
      exercises.map((e) => ({
        routine_id: routine.id,
        exercise_id: e.exercise_id,
        display_order: e.display_order,
        default_sets: e.default_sets,
      }))
    );
  }

  revalidatePath("/routines");
  return routine.id;
}

export async function updateRoutineAction(
  id: string,
  name: string,
  notes: string | null,
  exercises: RoutineExercisePayload[]
): Promise<void> {
  await updateRoutine(id, { name, notes });

  // Replace all exercises
  await deleteRoutineExercisesByRoutine(id);
  if (exercises.length > 0) {
    await createRoutineExercisesBatch(
      exercises.map((e) => ({
        routine_id: id,
        exercise_id: e.exercise_id,
        display_order: e.display_order,
        default_sets: e.default_sets,
      }))
    );
  }

  revalidatePath("/routines");
  revalidatePath(`/routines/${id}`);
}

export async function deleteRoutineAction(id: string): Promise<void> {
  await deleteRoutine(id);
  revalidatePath("/routines");
}
