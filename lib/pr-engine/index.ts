import { createClient } from "@/lib/supabase/server";
import { estimated1RM, exerciseVolume, workoutVolume } from "./formulas";
import type { PRResult, PersonalRecord } from "@/lib/types";

type ExerciseSetData = {
  exercise_id: string;
  exercise_name: string;
  sets: { weight_kg: number | null; reps: number }[];
};

export async function detectAndSavePRs(
  workoutId: string,
  exercises: ExerciseSetData[]
): Promise<PRResult[]> {
  const { supabase, userId } = await createClient();
  if (!userId) return [];

  const results: PRResult[] = [];

  for (const ex of exercises) {
    const { data: existingPRs } = await supabase
      .from("personal_records")
      .select("*")
      .eq("user_id", userId)
      .eq("exercise_id", ex.exercise_id);

    const prs = (existingPRs ?? []) as unknown as PersonalRecord[];
    const prMap = new Map(prs.map((pr) => [pr.record_type, pr]));

    const maxWeight = Math.max(
      ...ex.sets.map((s) => s.weight_kg ?? 0).filter((w) => w > 0),
      0
    );
    if (maxWeight > 0) {
      const existing = prMap.get("max_weight");
      if (!existing || maxWeight > existing.value) {
        await upsertPR(supabase, userId, ex.exercise_id, "max_weight", maxWeight, workoutId, existing?.id);
        results.push({
          exercise_id: ex.exercise_id, exercise_name: ex.exercise_name,
          record_type: "max_weight", old_value: existing?.value ?? null, new_value: maxWeight,
        });
      }
    }

    const maxReps = Math.max(...ex.sets.map((s) => s.reps), 0);
    if (maxReps > 0) {
      const existing = prMap.get("max_reps");
      if (!existing || maxReps > existing.value) {
        await upsertPR(supabase, userId, ex.exercise_id, "max_reps", maxReps, workoutId, existing?.id);
        results.push({
          exercise_id: ex.exercise_id, exercise_name: ex.exercise_name,
          record_type: "max_reps", old_value: existing?.value ?? null, new_value: maxReps,
        });
      }
    }

    const vol = exerciseVolume(ex.sets);
    if (vol > 0) {
      const existing = prMap.get("max_volume");
      if (!existing || vol > existing.value) {
        await upsertPR(supabase, userId, ex.exercise_id, "max_volume", vol, workoutId, existing?.id);
        results.push({
          exercise_id: ex.exercise_id, exercise_name: ex.exercise_name,
          record_type: "max_volume", old_value: existing?.value ?? null, new_value: vol,
        });
      }
    }

    const best1RM = Math.max(
      ...ex.sets
        .filter((s) => (s.weight_kg ?? 0) > 0 && s.reps > 0)
        .map((s) => estimated1RM(s.weight_kg!, s.reps)),
      0
    );
    if (best1RM > 0) {
      const existing = prMap.get("estimated_1rm");
      if (!existing || best1RM > existing.value) {
        const rounded = Math.round(best1RM * 100) / 100;
        await upsertPR(supabase, userId, ex.exercise_id, "estimated_1rm", rounded, workoutId, existing?.id);
        results.push({
          exercise_id: ex.exercise_id, exercise_name: ex.exercise_name,
          record_type: "estimated_1rm", old_value: existing?.value ?? null, new_value: rounded,
        });
      }
    }
  }

  // Global PRs
  const totalVol = workoutVolume(exercises);
  if (totalVol > 0) {
    const { data: gvData } = await supabase
      .from("personal_records").select("*")
      .eq("user_id", userId).eq("record_type", "global_max_volume")
      .is("exercise_id", null).single();

    const globalVolPR = gvData as unknown as PersonalRecord | null;
    if (!globalVolPR || totalVol > globalVolPR.value) {
      await upsertPR(supabase, userId, null, "global_max_volume", totalVol, workoutId, globalVolPR?.id);
      results.push({
        exercise_id: null, exercise_name: "Total Workout",
        record_type: "global_max_volume", old_value: globalVolPR?.value ?? null, new_value: totalVol,
      });
    }
  }

  const heaviestLift = Math.max(
    ...exercises.flatMap((ex) => ex.sets.map((s) => s.weight_kg ?? 0)), 0
  );
  if (heaviestLift > 0) {
    const { data: gwData } = await supabase
      .from("personal_records").select("*")
      .eq("user_id", userId).eq("record_type", "global_max_weight")
      .is("exercise_id", null).single();

    const globalWeightPR = gwData as unknown as PersonalRecord | null;
    if (!globalWeightPR || heaviestLift > globalWeightPR.value) {
      await upsertPR(supabase, userId, null, "global_max_weight", heaviestLift, workoutId, globalWeightPR?.id);
      results.push({
        exercise_id: null, exercise_name: "Overall",
        record_type: "global_max_weight", old_value: globalWeightPR?.value ?? null, new_value: heaviestLift,
      });
    }
  }

  return results;
}

async function upsertPR(
  supabase: any, userId: string, exerciseId: string | null,
  recordType: string, value: number, workoutId: string, existingId?: string
) {
  if (existingId) {
    await supabase.from("personal_records")
      .update({ value, achieved_at: new Date().toISOString(), workout_id: workoutId })
      .eq("id", existingId);
  } else {
    await supabase.from("personal_records").insert({
      user_id: userId, exercise_id: exerciseId, record_type: recordType,
      value, achieved_at: new Date().toISOString(), workout_id: workoutId,
    });
  }
}
