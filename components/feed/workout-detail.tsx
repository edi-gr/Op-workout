"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  formatDateLong,
  formatDuration,
  formatVolume,
  formatWeight,
} from "@/lib/utils/format";
import { setVolume } from "@/lib/pr-engine/formulas";
import { deleteWorkoutAction, updateFullWorkoutAction } from "./workout-actions";
import { ExerciseSearch } from "@/components/log/exercise-search";
import { EffortSelector } from "@/components/log/effort-selector";
import type { WorkoutWithDetails, Exercise } from "@/lib/types";

type WorkoutDetailProps = {
  workout: WorkoutWithDetails;
};

type EditSet = {
  localId: string;
  set_number: number;
  reps: number;
  weight_kg: number | null;
  effort: number | null;
  is_completed: boolean;
};

type EditExercise = {
  localId: string;
  exercise: Exercise;
  sets: EditSet[];
};

let _nextId = 1;
function localId() {
  return `edit-${_nextId++}`;
}

export function WorkoutDetail({ workout }: WorkoutDetailProps) {
  const router = useRouter();
  const [isDeleting, startDelete] = useTransition();
  const [isSaving, startSave] = useTransition();
  const [editing, setEditing] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  // Edit state
  const [date, setDate] = useState(() => {
    const d = new Date(workout.date);
    return d.toISOString().slice(0, 16);
  });
  const [duration, setDuration] = useState(
    workout.duration_minutes?.toString() ?? ""
  );
  const [notes, setNotes] = useState(workout.notes ?? "");
  const [effort, setEffort] = useState<number | null>(
    workout.overall_effort
  );
  const [bodyWeight, setBodyWeight] = useState(
    workout.body_weight_kg?.toString() ?? ""
  );
  const [exercises, setExercises] = useState<EditExercise[]>(() =>
    workout.workout_exercises.map((we) => ({
      localId: localId(),
      exercise: we.exercise,
      sets: we.sets.map((s) => ({
        localId: localId(),
        set_number: s.set_number,
        reps: s.reps,
        weight_kg: s.weight_kg,
        effort: s.effort,
        is_completed: s.is_completed,
      })),
    }))
  );

  const totalVolume = exercises.reduce(
    (sum, ex) =>
      sum + ex.sets.reduce((s, set) => s + setVolume(set.weight_kg, set.reps), 0),
    0
  );
  const totalSets = exercises.reduce((s, ex) => s + ex.sets.length, 0);

  const handleDelete = () => {
    if (!confirm("Delete this workout?")) return;
    startDelete(async () => {
      await deleteWorkoutAction(workout.id);
      router.push("/feed");
    });
  };

  const handleCancel = () => {
    setDate(new Date(workout.date).toISOString().slice(0, 16));
    setDuration(workout.duration_minutes?.toString() ?? "");
    setNotes(workout.notes ?? "");
    setEffort(workout.overall_effort);
    setBodyWeight(workout.body_weight_kg?.toString() ?? "");
    setExercises(
      workout.workout_exercises.map((we) => ({
        localId: localId(),
        exercise: we.exercise,
        sets: we.sets.map((s) => ({
          localId: localId(),
          set_number: s.set_number,
          reps: s.reps,
          weight_kg: s.weight_kg,
          effort: s.effort,
          is_completed: s.is_completed,
        })),
      }))
    );
    setEditing(false);
  };

  const handleSave = () => {
    startSave(async () => {
      await updateFullWorkoutAction(workout.id, {
        date: new Date(date).toISOString(),
        duration_minutes: duration ? parseInt(duration, 10) : null,
        notes: notes || null,
        overall_effort: effort,
        body_weight_kg: bodyWeight ? parseFloat(bodyWeight) : null,
        exercises: exercises.map((ex, i) => ({
          exercise_id: ex.exercise.id,
          display_order: i,
          sets: ex.sets.map((s) => ({
            set_number: s.set_number,
            reps: s.reps,
            weight_kg: s.weight_kg,
            effort: s.effort,
            is_completed: s.is_completed,
          })),
        })),
      });
      router.refresh();
      setEditing(false);
    });
  };

  const handleAddExercise = useCallback((exercise: Exercise) => {
    setExercises((prev) => [
      ...prev,
      {
        localId: localId(),
        exercise,
        sets: [
          {
            localId: localId(),
            set_number: 1,
            reps: 0,
            weight_kg: null,
            effort: null,
            is_completed: false,
          },
        ],
      },
    ]);
  }, []);

  const removeExercise = (exLocalId: string) => {
    setExercises((prev) => prev.filter((e) => e.localId !== exLocalId));
  };

  const addSet = (exLocalId: string) => {
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.localId !== exLocalId) return ex;
        const last = ex.sets[ex.sets.length - 1];
        return {
          ...ex,
          sets: [
            ...ex.sets,
            {
              localId: localId(),
              set_number: ex.sets.length + 1,
              reps: last?.reps ?? 0,
              weight_kg: last?.weight_kg ?? null,
              effort: null,
              is_completed: false,
            },
          ],
        };
      })
    );
  };

  const removeSet = (exLocalId: string, setLocalId: string) => {
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.localId !== exLocalId) return ex;
        return {
          ...ex,
          sets: ex.sets
            .filter((s) => s.localId !== setLocalId)
            .map((s, i) => ({ ...s, set_number: i + 1 })),
        };
      })
    );
  };

  const updateSet = (
    exLocalId: string,
    setLocalId: string,
    updates: Partial<EditSet>
  ) => {
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.localId !== exLocalId) return ex;
        return {
          ...ex,
          sets: ex.sets.map((s) =>
            s.localId === setLocalId ? { ...s, ...updates } : s
          ),
        };
      })
    );
  };

  return (
    <div className="flex flex-col gap-5 pb-24">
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
        <div className="flex items-center gap-2">
          {!editing && (
            <button
              className="text-sm text-primary font-medium hover:text-primary/80 transition-colors"
              onClick={() => setEditing(true)}
            >
              Edit
            </button>
          )}
          <button
            className="text-sm text-destructive/70 hover:text-destructive transition-colors font-medium"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            {isDeleting ? "..." : "Delete"}
          </button>
        </div>
      </div>

      {/* Title */}
      <h1 className="text-xl font-black">{formatDateLong(workout.date)}</h1>

      {/* Edit mode: date & duration */}
      {editing && (
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Date & Time
            </label>
            <Input
              type="datetime-local"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="h-11 rounded-xl bg-card/60 border-border/50"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Duration (min)
            </label>
            <Input
              type="text"
              inputMode="numeric"
              placeholder="60"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="h-11 rounded-xl bg-card/60 border-border/50"
            />
          </div>
        </div>
      )}

      {/* Summary stats */}
      <div className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-5">
        <div className="grid grid-cols-2 gap-4">
          <StatItem icon="⏱" label="Duration" value={formatDuration(editing ? (duration ? parseInt(duration) : null) : workout.duration_minutes)} />
          <StatItem icon="📊" label="Volume" value={formatVolume(totalVolume)} />
          <StatItem icon="🏋️" label="Exercises" value={String(exercises.length)} />
          <StatItem icon="🔢" label="Sets" value={String(totalSets)} />
        </div>
        {(editing ? effort : workout.overall_effort) && (
          <div className="flex items-center justify-between pt-3 mt-3 border-t border-border/50">
            <span className="text-xs text-muted-foreground">Effort</span>
            <span className="text-sm font-bold">{(editing ? effort : workout.overall_effort)}/10</span>
          </div>
        )}
        {(editing ? bodyWeight : workout.body_weight_kg?.toString()) && (
          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-muted-foreground">Body Weight</span>
            <span className="text-sm font-bold">
              {formatWeight(editing ? (bodyWeight ? parseFloat(bodyWeight) : null) : workout.body_weight_kg)}
            </span>
          </div>
        )}
      </div>

      {/* Photo */}
      {workout.post_workout_photo_url && (
        <div className="rounded-2xl overflow-hidden">
          <img
            src={workout.post_workout_photo_url}
            alt="Post-workout"
            className="w-full h-48 object-cover"
          />
        </div>
      )}

      {/* Notes */}
      {editing ? (
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Notes
          </label>
          <Textarea
            placeholder="How did the workout feel?"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="rounded-xl bg-card/60 border-border/50"
          />
        </div>
      ) : workout.notes ? (
        <div className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Notes</p>
          <p className="text-sm leading-relaxed">{workout.notes}</p>
        </div>
      ) : null}

      {/* Effort selector in edit mode */}
      {editing && (
        <>
          <EffortSelector value={effort} onChange={setEffort} />
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Body Weight (kg)
            </label>
            <Input
              type="text"
              inputMode="decimal"
              placeholder="75.0"
              value={bodyWeight}
              onChange={(e) => setBodyWeight(e.target.value)}
              className="h-11 rounded-xl bg-card/60 border-border/50"
            />
          </div>
        </>
      )}

      {/* Exercises */}
      <div className="flex flex-col gap-3">
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
          Exercises
        </h2>

        {exercises.map((ex) => {
          const exVolume = ex.sets.reduce(
            (s, set) => s + setVolume(set.weight_kg, set.reps),
            0
          );
          const showWeight = ex.exercise.type !== "bodyweight";

          return (
            <div
              key={ex.localId}
              className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden"
            >
              {/* Exercise header */}
              <div className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="h-8 w-8 rounded-lg bg-primary/15 flex items-center justify-center shrink-0">
                    <span className="text-xs font-bold text-primary">
                      {ex.sets.length}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <span className="font-bold text-sm truncate block">
                      {ex.exercise.name}
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      {ex.exercise.primary_muscle}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {exVolume > 0 && (
                    <span className="text-xs font-semibold text-primary/80">
                      {formatVolume(exVolume)}
                    </span>
                  )}
                  {editing && (
                    <button
                      type="button"
                      className="text-destructive/50 hover:text-destructive p-1 transition-colors"
                      onClick={() => removeExercise(ex.localId)}
                    >
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                        <path d="M18 6L6 18M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>

              {/* Sets */}
              <div className="px-3 pb-3 flex flex-col gap-1.5">
                {/* Column headers */}
                <div className="flex items-center gap-2 px-3 text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
                  <span className="w-6 text-center">Set</span>
                  {showWeight && (
                    <>
                      <span className="w-16 text-center">kg</span>
                      <span className="w-3" />
                    </>
                  )}
                  <span className="w-14 text-center">Reps</span>
                </div>

                {ex.sets.map((s) => (
                  <div
                    key={s.localId}
                    className="flex items-center gap-2 rounded-xl bg-secondary/40 px-3 py-2.5"
                  >
                    <span className="w-6 shrink-0 text-center text-xs font-bold text-muted-foreground">
                      {s.set_number}
                    </span>

                    {showWeight && (
                      <>
                        {editing ? (
                          <input
                            type="text"
                            inputMode="decimal"
                            placeholder="0"
                            value={s.weight_kg ?? ""}
                            onChange={(e) => {
                              const val = e.target.value;
                              updateSet(ex.localId, s.localId, {
                                weight_kg: val === "" ? null : parseFloat(val) || 0,
                              });
                            }}
                            className="h-9 w-16 rounded-lg border border-border/50 bg-background/60 px-2 text-center text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
                          />
                        ) : (
                          <span className="w-16 text-center text-sm font-medium">
                            {s.weight_kg ?? "—"}
                          </span>
                        )}
                        <span className="text-xs text-muted-foreground font-medium">×</span>
                      </>
                    )}

                    {editing ? (
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="0"
                        value={s.reps || ""}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateSet(ex.localId, s.localId, {
                            reps: val === "" ? 0 : parseInt(val, 10) || 0,
                          });
                        }}
                        className="h-9 w-14 rounded-lg border border-border/50 bg-background/60 px-2 text-center text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
                      />
                    ) : (
                      <span className="w-14 text-center text-sm font-medium">
                        {s.reps}
                      </span>
                    )}

                    {setVolume(s.weight_kg, s.reps) > 0 && (
                      <span className="text-[11px] text-muted-foreground min-w-12 text-right font-medium">
                        {setVolume(s.weight_kg, s.reps)}kg
                      </span>
                    )}

                    {s.is_completed && !editing && (
                      <span className="ml-auto text-primary text-xs font-bold">✓</span>
                    )}

                    {editing && (
                      <button
                        type="button"
                        className="ml-auto text-destructive/40 hover:text-destructive p-1 transition-colors"
                        onClick={() => removeSet(ex.localId, s.localId)}
                      >
                        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                          <path d="M5 12h14" />
                        </svg>
                      </button>
                    )}
                  </div>
                ))}

                {editing && (
                  <button
                    type="button"
                    className="h-8 text-xs text-primary hover:text-primary/80 hover:bg-primary/10 rounded-xl transition-colors font-medium px-3 self-start"
                    onClick={() => addSet(ex.localId)}
                  >
                    + Add Set
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {editing && (
          <Button
            type="button"
            variant="outline"
            className="h-11 border-dashed border-primary/30 text-primary hover:bg-primary/5 rounded-2xl"
            onClick={() => setShowSearch(true)}
          >
            + Add Exercise
          </Button>
        )}
      </div>

      {/* Edit mode action buttons */}
      {editing && (
        <div className="flex flex-col gap-2.5 mt-2">
          <Button
            className="h-14 text-base font-bold rounded-2xl bg-linear-to-r from-primary to-purple-500 hover:opacity-90 transition-opacity shadow-lg shadow-primary/20"
            onClick={handleSave}
            disabled={isSaving}
          >
            {isSaving ? "Saving..." : "Save Changes"}
          </Button>
          <Button
            variant="ghost"
            className="h-12 text-sm text-muted-foreground"
            onClick={handleCancel}
          >
            Cancel
          </Button>
        </div>
      )}

      <ExerciseSearch
        open={showSearch}
        onClose={() => setShowSearch(false)}
        onSelect={handleAddExercise}
      />
    </div>
  );
}

function StatItem({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-secondary/50 p-3">
      <span className="text-lg">{icon}</span>
      <div>
        <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</p>
        <p className="text-base font-bold">{value}</p>
      </div>
    </div>
  );
}
