"use server";

import { getPersonalRecordsForExercises } from "@/lib/db/personal-records";
import type { PersonalRecord } from "@/lib/types";

export async function getPersonalRecordsForExercisesAction(
  exerciseIds: string[]
): Promise<PersonalRecord[]> {
  return getPersonalRecordsForExercises(exerciseIds);
}
