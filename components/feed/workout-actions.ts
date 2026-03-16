"use server";

import { revalidatePath } from "next/cache";
import { deleteWorkout, updateWorkout } from "@/lib/db/workouts";
import { deleteWorkoutExercisesByWorkout, createWorkoutExercisesBatch } from "@/lib/db/workout-exercises";
import { createSetsBatch } from "@/lib/db/sets";
import type { WorkoutUpdate } from "@/lib/types";

export async function deleteWorkoutAction(id: string): Promise<void> {
  await deleteWorkout(id);
  revalidatePath("/feed");
}

export async function updateWorkoutAction(
  id: string,
  data: WorkoutUpdate
): Promise<void> {
  await updateWorkout(id, data);
  revalidatePath("/feed");
  revalidatePath(`/feed/${id}`);
}

type SetPayload = {
  set_number: number;
  reps: number;
  weight_kg: number | null;
  effort: number | null;
  is_completed: boolean;
};

type ExercisePayload = {
  exercise_id: string;
  display_order: number;
  sets: SetPayload[];
};

type UpdateFullWorkoutPayload = {
  date: string;
  duration_minutes: number | null;
  notes: string | null;
  overall_effort: number | null;
  body_weight_kg: number | null;
  exercises: ExercisePayload[];
};

export async function updateFullWorkoutAction(
  workoutId: string,
  payload: UpdateFullWorkoutPayload
): Promise<void> {
  await updateWorkout(workoutId, {
    date: payload.date,
    duration_minutes: payload.duration_minutes,
    notes: payload.notes,
    overall_effort: payload.overall_effort,
    body_weight_kg: payload.body_weight_kg,
  });

  await deleteWorkoutExercisesByWorkout(workoutId);

  if (payload.exercises.length > 0) {
    const weInserts = payload.exercises.map((ex) => ({
      workout_id: workoutId,
      exercise_id: ex.exercise_id,
      display_order: ex.display_order,
    }));
    const workoutExercises = await createWorkoutExercisesBatch(weInserts);

    const setInserts = payload.exercises.flatMap((ex, i) =>
      ex.sets.map((s) => ({
        workout_exercise_id: workoutExercises[i].id,
        set_number: s.set_number,
        reps: s.reps,
        weight_kg: s.weight_kg,
        effort: s.effort,
        is_completed: s.is_completed,
      }))
    );

    if (setInserts.length > 0) {
      await createSetsBatch(setInserts);
    }
  }

  revalidatePath("/feed");
  revalidatePath(`/feed/${workoutId}`);
  revalidatePath("/progress");
}
