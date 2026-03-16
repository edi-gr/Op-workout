"use server";

import { revalidatePath } from "next/cache";
import { createWorkout } from "@/lib/db/workouts";
import { createWorkoutExercisesBatch } from "@/lib/db/workout-exercises";
import { createSetsBatch } from "@/lib/db/sets";
import { createBodyMeasurement } from "@/lib/db/body-measurements";
import { detectAndSavePRs } from "@/lib/pr-engine";
import { createClient } from "@/lib/supabase/server";
import type { PRResult } from "@/lib/types";

type SetPayload = {
  set_number: number;
  reps: number;
  weight_kg: number | null;
  effort: number | null;
  is_completed: boolean;
};

type ExercisePayload = {
  exercise_id: string;
  exercise_name: string;
  display_order: number;
  sets: SetPayload[];
};

type SaveWorkoutPayload = {
  date: string;
  duration_minutes: number | null;
  notes: string | null;
  overall_effort: number | null;
  body_weight_kg: number | null;
  photo_base64: string | null;
  exercises: ExercisePayload[];
};

export async function saveWorkoutAction(
  payload: SaveWorkoutPayload
): Promise<{ workoutId: string; prs: PRResult[] }> {
  // 1. Upload photo if provided
  let photoUrl: string | null = null;
  if (payload.photo_base64) {
    const { supabase } = await createClient();
    const fileName = `workout-${Date.now()}.jpg`;
    const buffer = Buffer.from(payload.photo_base64, "base64");
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("workout-photos")
      .upload(fileName, buffer, { contentType: "image/jpeg" });

    if (!uploadError && uploadData) {
      const {
        data: { publicUrl },
      } = supabase.storage.from("workout-photos").getPublicUrl(uploadData.path);
      photoUrl = publicUrl;
    }
  }

  // 2. Create workout
  const workout = await createWorkout({
    date: payload.date,
    duration_minutes: payload.duration_minutes,
    notes: payload.notes,
    overall_effort: payload.overall_effort,
    body_weight_kg: payload.body_weight_kg,
    post_workout_photo_url: photoUrl,
  });

  // 3. Bulk insert workout_exercises
  const weInserts = payload.exercises.map((ex) => ({
    workout_id: workout.id,
    exercise_id: ex.exercise_id,
    display_order: ex.display_order,
  }));
  const workoutExercises = await createWorkoutExercisesBatch(weInserts);

  // 4. Bulk insert sets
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
  await createSetsBatch(setInserts);

  // 5. PR engine
  const prExercises = payload.exercises.map((ex) => ({
    exercise_id: ex.exercise_id,
    exercise_name: ex.exercise_name,
    sets: ex.sets.map((s) => ({
      weight_kg: s.weight_kg,
      reps: s.reps,
    })),
  }));
  const prs = await detectAndSavePRs(workout.id, prExercises);

  // 6. Body measurement
  if (payload.body_weight_kg) {
    await createBodyMeasurement({
      weight_kg: payload.body_weight_kg,
      date: new Date(payload.date).toISOString().split("T")[0],
    });
  }

  revalidatePath("/feed");
  revalidatePath("/progress");
  revalidatePath("/profile");

  return { workoutId: workout.id, prs };
}
