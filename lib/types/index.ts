import type { Database } from "./database";

export type { Database } from "./database";

export type Exercise = Database["public"]["Tables"]["exercises"]["Row"];
export type ExerciseInsert = Database["public"]["Tables"]["exercises"]["Insert"];
export type ExerciseUpdate = Database["public"]["Tables"]["exercises"]["Update"];

export type Routine = Database["public"]["Tables"]["routines"]["Row"];
export type RoutineInsert = Database["public"]["Tables"]["routines"]["Insert"];
export type RoutineUpdate = Database["public"]["Tables"]["routines"]["Update"];

export type RoutineExercise = Database["public"]["Tables"]["routine_exercises"]["Row"];
export type RoutineExerciseInsert = Database["public"]["Tables"]["routine_exercises"]["Insert"];
export type RoutineExerciseUpdate = Database["public"]["Tables"]["routine_exercises"]["Update"];

export type Workout = Database["public"]["Tables"]["workouts"]["Row"];
export type WorkoutInsert = Database["public"]["Tables"]["workouts"]["Insert"];
export type WorkoutUpdate = Database["public"]["Tables"]["workouts"]["Update"];

export type WorkoutExercise = Database["public"]["Tables"]["workout_exercises"]["Row"];
export type WorkoutExerciseInsert = Database["public"]["Tables"]["workout_exercises"]["Insert"];

export type Set = Database["public"]["Tables"]["sets"]["Row"];
export type SetInsert = Database["public"]["Tables"]["sets"]["Insert"];
export type SetUpdate = Database["public"]["Tables"]["sets"]["Update"];

export type BodyMeasurement = Database["public"]["Tables"]["body_measurements"]["Row"];
export type BodyMeasurementInsert = Database["public"]["Tables"]["body_measurements"]["Insert"];

export type PersonalRecord = Database["public"]["Tables"]["personal_records"]["Row"];
export type PersonalRecordInsert = Database["public"]["Tables"]["personal_records"]["Insert"];

export type WorkoutWithDetails = Workout & {
  workout_exercises: (WorkoutExercise & {
    exercise: Exercise;
    sets: Set[];
  })[];
};

export type RoutineWithExercises = Routine & {
  routine_exercises: (RoutineExercise & {
    exercise: Exercise;
  })[];
};

// Local state types for the workout logger (client-side)
export type SetLocal = {
  localId: string;
  set_number: number;
  reps: number;
  weight_kg: number | null;
  effort: number | null;
  is_completed: boolean;
  isPR?: boolean;
  prTypes?: string[];
};

export type WorkoutExerciseLocal = {
  localId: string;
  exercise: Exercise;
  sets: SetLocal[];
};

export type PRResult = {
  exercise_id: string | null;
  exercise_name: string;
  record_type: string;
  old_value: number | null;
  new_value: number;
};
