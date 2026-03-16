import { createClient } from "@/lib/supabase/server";
import type { Set, SetInsert, SetUpdate } from "@/lib/types";

export async function createSet(data: SetInsert): Promise<Set> {
  const { supabase } = await createClient();
  const { data: set, error } = await supabase
    .from("sets")
    .insert(data as any)
    .select()
    .single();

  if (error) throw new Error(`Failed to create set: ${error.message}`);
  return set as unknown as Set;
}

export async function createSetsBatch(items: SetInsert[]): Promise<Set[]> {
  if (items.length === 0) return [];
  const { supabase } = await createClient();
  const { data, error } = await supabase
    .from("sets")
    .insert(items as any)
    .select();

  if (error) throw new Error(`Failed to create sets: ${error.message}`);
  return (data ?? []) as unknown as Set[];
}

export async function updateSet(id: string, data: SetUpdate): Promise<Set> {
  const { supabase } = await createClient();
  const { data: set, error } = await supabase
    .from("sets")
    .update(data as any)
    .eq("id", id)
    .select()
    .single();

  if (error) throw new Error(`Failed to update set: ${error.message}`);
  return set as unknown as Set;
}

export async function deleteSet(id: string): Promise<void> {
  const { supabase } = await createClient();
  const { error } = await supabase.from("sets").delete().eq("id", id);
  if (error) throw new Error(`Failed to delete set: ${error.message}`);
}
