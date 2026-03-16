"use client";

import { useCallback, useMemo, useState } from "react";
import type { Exercise, SetLocal, WorkoutExerciseLocal } from "@/lib/types";
import { setVolume, estimated1RM } from "@/lib/pr-engine/formulas";
import type { PersonalRecord } from "@/lib/types";

let nextId = 1;
function localId() {
  return `local-${nextId++}`;
}

export function useWorkoutLogger() {
  const [exercises, setExercises] = useState<WorkoutExerciseLocal[]>([]);
  const [existingPRs, setExistingPRs] = useState<PersonalRecord[]>([]);

  const addExercise = useCallback(
    (
      exercise: Exercise,
      prefillSets?: { set_number: number; reps: number; weight_kg: number | null }[]
    ) => {
      const sets: SetLocal[] = (prefillSets && prefillSets.length > 0
        ? prefillSets
        : [{ set_number: 1, reps: 0, weight_kg: null }]
      ).map((s) => ({
        localId: localId(),
        set_number: s.set_number,
        reps: s.reps,
        weight_kg: s.weight_kg,
        effort: null,
        is_completed: false,
      }));

      setExercises((prev) => [
        ...prev,
        { localId: localId(), exercise, sets },
      ]);
    },
    []
  );

  const removeExercise = useCallback((exerciseLocalId: string) => {
    setExercises((prev) => prev.filter((e) => e.localId !== exerciseLocalId));
  }, []);

  const addSet = useCallback((exerciseLocalId: string) => {
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.localId !== exerciseLocalId) return ex;
        const lastSet = ex.sets[ex.sets.length - 1];
        const newSet: SetLocal = {
          localId: localId(),
          set_number: ex.sets.length + 1,
          reps: lastSet?.reps ?? 0,
          weight_kg: lastSet?.weight_kg ?? null,
          effort: null,
          is_completed: false,
        };
        return { ...ex, sets: [...ex.sets, newSet] };
      })
    );
  }, []);

  const updateSet = useCallback(
    (exerciseLocalId: string, setLocalId: string, updates: Partial<SetLocal>) => {
      setExercises((prev) =>
        prev.map((ex) => {
          if (ex.localId !== exerciseLocalId) return ex;
          return {
            ...ex,
            sets: ex.sets.map((s) =>
              s.localId === setLocalId ? { ...s, ...updates } : s
            ),
          };
        })
      );
    },
    []
  );

  const removeSet = useCallback(
    (exerciseLocalId: string, setLocalId: string) => {
      setExercises((prev) =>
        prev.map((ex) => {
          if (ex.localId !== exerciseLocalId) return ex;
          const filtered = ex.sets
            .filter((s) => s.localId !== setLocalId)
            .map((s, i) => ({ ...s, set_number: i + 1 }));
          return { ...ex, sets: filtered };
        })
      );
    },
    []
  );

  const toggleSetComplete = useCallback(
    (exerciseLocalId: string, setLocalId: string) => {
      setExercises((prev) =>
        prev.map((ex) => {
          if (ex.localId !== exerciseLocalId) return ex;
          return {
            ...ex,
            sets: ex.sets.map((s) =>
              s.localId === setLocalId
                ? { ...s, is_completed: !s.is_completed }
                : s
            ),
          };
        })
      );
    },
    []
  );

  // Compute volume and PR badges
  const exercisesWithVolume = useMemo(() => {
    return exercises.map((ex) => {
      const exPRs = existingPRs.filter(
        (pr) => pr.exercise_id === ex.exercise.id
      );
      const prMap = new Map(exPRs.map((pr) => [pr.record_type, pr.value]));

      const setsWithPR = ex.sets.map((s) => {
        const prTypes: string[] = [];
        const w = s.weight_kg ?? 0;

        if (w > 0 && w > (prMap.get("max_weight") ?? 0)) {
          prTypes.push("max_weight");
        }
        if (s.reps > 0 && s.reps > (prMap.get("max_reps") ?? 0)) {
          prTypes.push("max_reps");
        }
        if (w > 0 && s.reps > 0) {
          const e1rm = estimated1RM(w, s.reps);
          if (e1rm > (prMap.get("estimated_1rm") ?? 0)) {
            prTypes.push("estimated_1rm");
          }
        }

        return { ...s, isPR: prTypes.length > 0, prTypes };
      });

      const totalVolume = ex.sets.reduce(
        (sum, s) => sum + setVolume(s.weight_kg, s.reps),
        0
      );

      return { ...ex, sets: setsWithPR, totalVolume };
    });
  }, [exercises, existingPRs]);

  const totalWorkoutVolume = useMemo(
    () =>
      exercisesWithVolume.reduce((sum, ex) => sum + ex.totalVolume, 0),
    [exercisesWithVolume]
  );

  return {
    exercises: exercisesWithVolume,
    totalWorkoutVolume,
    addExercise,
    removeExercise,
    addSet,
    updateSet,
    removeSet,
    toggleSetComplete,
    setExistingPRs,
  };
}
