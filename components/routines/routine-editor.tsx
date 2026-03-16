"use client";

import { useCallback, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ExerciseSearch } from "@/components/log/exercise-search";
import {
  createRoutineAction,
  updateRoutineAction,
  deleteRoutineAction,
} from "@/app/routines/actions";
import type { Exercise, RoutineWithExercises } from "@/lib/types";

type RoutineExerciseItem = {
  localId: string;
  exercise: Exercise;
  default_sets: number;
};

let _id = 1;
function nextLocalId() {
  return `re-${_id++}`;
}

type RoutineEditorProps = {
  routine?: RoutineWithExercises;
};

export function RoutineEditor({ routine }: RoutineEditorProps) {
  const router = useRouter();
  const [isSaving, startSaving] = useTransition();
  const [isDeleting, startDeleting] = useTransition();

  const [name, setName] = useState(routine?.name ?? "");
  const [notes, setNotes] = useState(routine?.notes ?? "");
  const [exercises, setExercises] = useState<RoutineExerciseItem[]>(
    () =>
      routine?.routine_exercises.map((re) => ({
        localId: nextLocalId(),
        exercise: re.exercise,
        default_sets: re.default_sets,
      })) ?? []
  );
  const [showSearch, setShowSearch] = useState(false);

  const handleAddExercise = useCallback((exercise: Exercise) => {
    setExercises((prev) => [
      ...prev,
      { localId: nextLocalId(), exercise, default_sets: 3 },
    ]);
  }, []);

  const handleRemove = (localId: string) => {
    setExercises((prev) => prev.filter((e) => e.localId !== localId));
  };

  const handleSetCount = (localId: string, count: number) => {
    setExercises((prev) =>
      prev.map((e) =>
        e.localId === localId ? { ...e, default_sets: count } : e
      )
    );
  };

  const moveUp = (index: number) => {
    if (index === 0) return;
    setExercises((prev) => {
      const arr = [...prev];
      [arr[index - 1], arr[index]] = [arr[index], arr[index - 1]];
      return arr;
    });
  };

  const moveDown = (index: number) => {
    setExercises((prev) => {
      if (index >= prev.length - 1) return prev;
      const arr = [...prev];
      [arr[index], arr[index + 1]] = [arr[index + 1], arr[index]];
      return arr;
    });
  };

  const handleSave = () => {
    if (!name.trim()) return;

    startSaving(async () => {
      const payload = exercises.map((e, i) => ({
        exercise_id: e.exercise.id,
        display_order: i,
        default_sets: e.default_sets,
      }));

      if (routine) {
        await updateRoutineAction(routine.id, name, notes || null, payload);
        router.push("/routines");
      } else {
        await createRoutineAction(name, notes || null, payload);
        router.push("/routines");
      }
    });
  };

  const handleDelete = () => {
    if (!routine || !confirm("Delete this routine?")) return;
    startDeleting(async () => {
      await deleteRoutineAction(routine.id);
      router.push("/routines");
    });
  };

  return (
    <div className="flex flex-col gap-5 px-4 pt-6 pb-24">
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M15 18l-6-6 6-6" />
          </svg>
          Back
        </button>
        {routine && (
          <button
            className="text-sm text-destructive/70 hover:text-destructive transition-colors font-medium"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </button>
        )}
      </div>

      <h1 className="text-2xl font-black">
        {routine ? "Edit Routine" : "New Routine"}
      </h1>

      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Name
        </label>
        <Input
          placeholder="Push Day, Pull Day..."
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="h-11 rounded-xl bg-card/60 border-border/50"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Notes
        </label>
        <Textarea
          placeholder="Optional notes..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          className="rounded-xl bg-card/60 border-border/50"
        />
      </div>

      <div className="flex flex-col gap-2.5">
        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Exercises ({exercises.length})
        </label>

        {exercises.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border/50 py-8 text-center text-sm text-muted-foreground">
            No exercises added yet
          </div>
        )}

        {exercises.map((item, index) => (
          <div
            key={item.localId}
            className="flex items-center gap-2 rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-3"
          >
            {/* Reorder buttons */}
            <div className="flex flex-col gap-0.5 shrink-0">
              <button
                type="button"
                className="text-muted-foreground/50 hover:text-foreground p-0.5 transition-colors"
                onClick={() => moveUp(index)}
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                  <path d="M18 15l-6-6-6 6" />
                </svg>
              </button>
              <button
                type="button"
                className="text-muted-foreground/50 hover:text-foreground p-0.5 transition-colors"
                onClick={() => moveDown(index)}
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </button>
            </div>

            {/* Exercise info */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold truncate">
                {item.exercise.name}
              </p>
              <p className="text-[10px] text-muted-foreground">
                {item.exercise.primary_muscle}
              </p>
            </div>

            {/* Sets count */}
            <div className="flex items-center gap-1.5 shrink-0">
              <Input
                type="text"
                inputMode="numeric"
                className="h-8 w-12 text-center text-xs rounded-lg bg-secondary/50 border-border/50 font-bold"
                value={item.default_sets}
                onChange={(e) =>
                  handleSetCount(
                    item.localId,
                    parseInt(e.target.value, 10) || 1
                  )
                }
              />
              <span className="text-[10px] text-muted-foreground font-medium">sets</span>
            </div>

            {/* Remove */}
            <button
              type="button"
              className="text-destructive/50 hover:text-destructive text-sm p-1.5 transition-colors"
              onClick={() => handleRemove(item.localId)}
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}

        <Button
          type="button"
          variant="outline"
          className="h-11 border-dashed border-primary/30 text-primary hover:bg-primary/5 rounded-2xl"
          onClick={() => setShowSearch(true)}
        >
          + Add Exercise
        </Button>
      </div>

      <Button
        className="h-14 mt-2 text-base font-bold rounded-2xl bg-linear-to-r from-primary to-purple-500 hover:opacity-90 transition-opacity shadow-lg shadow-primary/20"
        onClick={handleSave}
        disabled={isSaving || !name.trim()}
      >
        {isSaving ? "Saving..." : routine ? "Update Routine" : "Create Routine"}
      </Button>

      <ExerciseSearch
        open={showSearch}
        onClose={() => setShowSearch(false)}
        onSelect={handleAddExercise}
      />
    </div>
  );
}
