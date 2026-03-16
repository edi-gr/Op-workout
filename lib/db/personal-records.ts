import { createClient } from "@/lib/supabase/server";
import type { PersonalRecord, PersonalRecordInsert } from "@/lib/types";

export async function getPersonalRecords(exerciseId?: string): Promise<PersonalRecord[]> {
  const { supabase } = await createClient();
  let q = supabase
    .from("personal_records")
    .select("*")
    .order("achieved_at", { ascending: false }) as any;

  if (exerciseId) {
    q = q.eq("exercise_id", exerciseId);
  }

  const { data, error } = await q;
  if (error) throw new Error(`Failed to fetch personal records: ${error.message}`);
  return (data ?? []) as PersonalRecord[];
}

export async function getPersonalRecordsForExercises(exerciseIds: string[]): Promise<PersonalRecord[]> {
  if (exerciseIds.length === 0) return [];
  const { supabase } = await createClient();
  const { data, error } = await supabase
    .from("personal_records")
    .select("*")
    .in("exercise_id", exerciseIds);

  if (error) throw new Error(`Failed to fetch personal records: ${error.message}`);
  return (data ?? []) as unknown as PersonalRecord[];
}

export async function getGlobalRecords(): Promise<PersonalRecord[]> {
  const { supabase } = await createClient();
  const { data, error } = await supabase
    .from("personal_records")
    .select("*")
    .is("exercise_id", null);

  if (error) throw new Error(`Failed to fetch global records: ${error.message}`);
  return (data ?? []) as unknown as PersonalRecord[];
}

export async function upsertPersonalRecord(data: PersonalRecordInsert): Promise<PersonalRecord> {
  const { supabase, userId } = await createClient();

  let q = supabase
    .from("personal_records")
    .select("id")
    .eq("user_id", userId)
    .eq("record_type", data.record_type) as any;

  if (data.exercise_id) {
    q = q.eq("exercise_id", data.exercise_id);
  } else {
    q = q.is("exercise_id", null);
  }

  const { data: existing } = await q.single();

  if (existing) {
    const { data: record, error } = await supabase
      .from("personal_records")
      .update({
        value: data.value,
        achieved_at: data.achieved_at,
        workout_id: data.workout_id,
      } as any)
      .eq("id", (existing as any).id)
      .select()
      .single();

    if (error) throw new Error(`Failed to update personal record: ${error.message}`);
    return record as unknown as PersonalRecord;
  } else {
    const { data: record, error } = await supabase
      .from("personal_records")
      .insert({ ...data, user_id: userId } as any)
      .select()
      .single();

    if (error) throw new Error(`Failed to create personal record: ${error.message}`);
    return record as unknown as PersonalRecord;
  }
}
