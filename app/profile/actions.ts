"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  createBodyMeasurement,
  deleteBodyMeasurement,
  getBodyMeasurements,
} from "@/lib/db/body-measurements";
import type { BodyMeasurement } from "@/lib/types";
import {
  differenceInCalendarDays,
  parseISO,
  getISOWeek,
  getISOWeekYear,
} from "date-fns";

export type Stats = {
  dayStreak: number;
  weekStreak: number;
  monthStreak: number;
  totalWorkouts: number;
  totalDaysTrained: number;
  totalVolume: number;
  favouriteExercise: string | null;
  longestWorkout: number;
};

export async function getStats(): Promise<Stats> {
  const { supabase } = await createClient();

  // Get all workout dates + durations
  const { data: workoutsData } = await supabase
    .from("workouts")
    .select("date, duration_minutes, workout_exercises(sets(weight_kg, reps))")
    .order("date", { ascending: false });

  const workouts = (workoutsData ?? []) as any[];
  if (!workouts || workouts.length === 0) {
    return {
      dayStreak: 0,
      weekStreak: 0,
      monthStreak: 0,
      totalWorkouts: 0,
      totalDaysTrained: 0,
      totalVolume: 0,
      favouriteExercise: null,
      longestWorkout: 0,
    };
  }

  // Unique days
  const uniqueDays = new Set(
    workouts.map((w) => w.date.split("T")[0])
  );
  const sortedDays = Array.from(uniqueDays).sort().reverse();

  // Day streak
  let dayStreak = 0;
  const today = new Date().toISOString().split("T")[0];
  if (sortedDays[0] === today || differenceInCalendarDays(new Date(), parseISO(sortedDays[0])) <= 1) {
    dayStreak = 1;
    for (let i = 1; i < sortedDays.length; i++) {
      const diff = differenceInCalendarDays(
        parseISO(sortedDays[i - 1]),
        parseISO(sortedDays[i])
      );
      if (diff === 1) dayStreak++;
      else break;
    }
  }

  // Week streak
  const weeks = [
    ...new Set(
      sortedDays.map((d) => {
        const date = parseISO(d);
        return `${getISOWeekYear(date)}-W${getISOWeek(date)}`;
      })
    ),
  ].sort().reverse();

  let weekStreak = 0;
  if (weeks.length > 0) {
    weekStreak = 1;
    for (let i = 1; i < weeks.length; i++) {
      const [y1, w1] = weeks[i - 1].split("-W").map(Number);
      const [y2, w2] = weeks[i].split("-W").map(Number);
      const prevWeek = w1 === 1 ? { y: y1 - 1, w: 52 } : { y: y1, w: w1 - 1 };
      if (y2 === prevWeek.y && w2 === prevWeek.w) weekStreak++;
      else break;
    }
  }

  // Month streak
  const months = [
    ...new Set(sortedDays.map((d) => d.slice(0, 7))),
  ].sort().reverse();

  let monthStreak = 0;
  if (months.length > 0) {
    monthStreak = 1;
    for (let i = 1; i < months.length; i++) {
      const [y1, m1] = months[i - 1].split("-").map(Number);
      const [y2, m2] = months[i].split("-").map(Number);
      const prev =
        m1 === 1 ? { y: y1 - 1, m: 12 } : { y: y1, m: m1 - 1 };
      if (y2 === prev.y && m2 === prev.m) monthStreak++;
      else break;
    }
  }

  // Total volume
  let totalVolume = 0;
  for (const w of workouts) {
    for (const we of w.workout_exercises || []) {
      for (const s of we.sets || []) {
        totalVolume += (s.weight_kg ?? 0) * s.reps;
      }
    }
  }

  // Longest workout
  const longestWorkout = Math.max(
    ...workouts.map((w) => w.duration_minutes ?? 0),
    0
  );

  // Favourite exercise
  const { data: exCountsData } = await supabase
    .from("workout_exercises")
    .select("exercise_id, exercise:exercises(name)");

  const exCounts = (exCountsData ?? []) as any[];
  const countMap = new Map<string, { name: string; count: number }>();
  for (const ec of exCounts) {
    const name = ec.exercise?.name;
    if (!name) continue;
    const entry = countMap.get(ec.exercise_id) ?? { name, count: 0 };
    entry.count++;
    countMap.set(ec.exercise_id, entry);
  }

  let favouriteExercise: string | null = null;
  let maxCount = 0;
  for (const [, v] of countMap) {
    if (v.count > maxCount) {
      maxCount = v.count;
      favouriteExercise = v.name;
    }
  }

  return {
    dayStreak,
    weekStreak,
    monthStreak,
    totalWorkouts: workouts.length,
    totalDaysTrained: uniqueDays.size,
    totalVolume: Math.round(totalVolume),
    favouriteExercise,
    longestWorkout,
  };
}

export async function getBodyMeasurementsAction(): Promise<
  BodyMeasurement[]
> {
  return getBodyMeasurements();
}

export async function addBodyMeasurementAction(
  weight: number,
  date: string,
  notes: string | null
): Promise<void> {
  await createBodyMeasurement({ weight_kg: weight, date, notes });
  revalidatePath("/profile");
}

export async function deleteBodyMeasurementAction(
  id: string
): Promise<void> {
  await deleteBodyMeasurement(id);
  revalidatePath("/profile");
}
