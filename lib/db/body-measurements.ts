import { createClient } from "@/lib/supabase/server";
import type { BodyMeasurement, BodyMeasurementInsert } from "@/lib/types";

export async function getBodyMeasurements(limit = 100): Promise<BodyMeasurement[]> {
  const { supabase } = await createClient();
  const { data, error } = await supabase
    .from("body_measurements")
    .select("*")
    .order("date", { ascending: false })
    .limit(limit);

  if (error) throw new Error(`Failed to fetch body measurements: ${error.message}`);
  return (data ?? []) as unknown as BodyMeasurement[];
}

export async function getLatestBodyWeight(): Promise<number | null> {
  const { supabase } = await createClient();
  const { data, error } = await supabase
    .from("body_measurements")
    .select("weight_kg")
    .order("date", { ascending: false })
    .limit(1)
    .single();

  if (error) return null;
  return (data as any).weight_kg;
}

export async function createBodyMeasurement(data: BodyMeasurementInsert): Promise<BodyMeasurement> {
  const { supabase, userId } = await createClient();

  const { data: measurement, error } = await supabase
    .from("body_measurements")
    .insert({ ...data, user_id: userId } as any)
    .select()
    .single();

  if (error) throw new Error(`Failed to create body measurement: ${error.message}`);
  return measurement as unknown as BodyMeasurement;
}

export async function deleteBodyMeasurement(id: string): Promise<void> {
  const { supabase } = await createClient();
  const { error } = await supabase.from("body_measurements").delete().eq("id", id);
  if (error) throw new Error(`Failed to delete body measurement: ${error.message}`);
}
