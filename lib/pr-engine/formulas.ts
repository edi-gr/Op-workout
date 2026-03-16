export function estimated1RM(weight: number, reps: number): number {
  if (reps <= 0 || weight <= 0) return 0;
  if (reps === 1) return weight;
  return weight * (1 + reps / 30);
}

export function setVolume(
  weight: number | null,
  reps: number
): number {
  return (weight ?? 0) * reps;
}

export function exerciseVolume(
  sets: { weight_kg: number | null; reps: number }[]
): number {
  return sets.reduce((sum, s) => sum + setVolume(s.weight_kg, s.reps), 0);
}

export function workoutVolume(
  exercises: { sets: { weight_kg: number | null; reps: number }[] }[]
): number {
  return exercises.reduce((sum, ex) => sum + exerciseVolume(ex.sets), 0);
}
