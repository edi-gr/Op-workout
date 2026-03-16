"use client";

import { useCallback, useEffect, useState, useTransition, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useWorkoutLogger } from "@/hooks/use-workout-logger";
import { ExerciseCard } from "./exercise-card";
import { ExerciseSearch } from "./exercise-search";
import { EffortSelector } from "./effort-selector";
import { PhotoUpload } from "./photo-upload";
import { Textarea } from "@/components/ui/textarea";
import { formatVolume } from "@/lib/utils/format";
import { saveWorkoutAction } from "@/app/log/actions";
import { getLastSessionSetsAction, getRoutineExercisesAction } from "./exercise-search-actions";
import { getPersonalRecordsForExercisesAction } from "./pr-actions";
import type { Exercise, PRResult } from "@/lib/types";
import { Suspense } from "react";

const MOTIVATIONAL_MESSAGES = [
  { emoji: "🔥", title: "Beast Mode!", subtitle: "Another workout crushed. You're unstoppable." },
  { emoji: "💪", title: "Gains Incoming!", subtitle: "Your future self is thanking you right now." },
  { emoji: "🏆", title: "Champion!", subtitle: "Consistency is the real superpower." },
  { emoji: "⚡", title: "Electric!", subtitle: "That workout was pure energy." },
  { emoji: "🚀", title: "To The Moon!", subtitle: "Your progress is out of this world." },
  { emoji: "👑", title: "King/Queen Move!", subtitle: "Royalty doesn't skip workouts." },
  { emoji: "🎯", title: "On Target!", subtitle: "Every rep counts. Every set matters." },
  { emoji: "💎", title: "Diamond Effort!", subtitle: "Pressure creates diamonds. Keep going." },
  { emoji: "🌟", title: "Star Performance!", subtitle: "You showed up when it mattered most." },
  { emoji: "🐺", title: "Wolf Mentality!", subtitle: "The pack is inspired by your dedication." },
  { emoji: "⭐", title: "Superstar!", subtitle: "Another day, another step closer to greatness." },
  { emoji: "🦾", title: "Iron Will!", subtitle: "Nothing can stop someone this determined." },
];

function getRandomMotivation() {
  return MOTIVATIONAL_MESSAGES[Math.floor(Math.random() * MOTIVATIONAL_MESSAGES.length)];
}

function LogWorkoutInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isSaving, startSaving] = useTransition();
  const routineLoaded = useRef(false);

  const {
    exercises,
    totalWorkoutVolume,
    addExercise,
    removeExercise,
    addSet,
    updateSet,
    removeSet,
    toggleSetComplete,
    setExistingPRs,
  } = useWorkoutLogger();

  const [showSearch, setShowSearch] = useState(false);
  const [date, setDate] = useState(() => {
    const now = new Date();
    return now.toISOString().slice(0, 16);
  });
  const [duration, setDuration] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [effort, setEffort] = useState<number | null>(null);
  const [bodyWeight, setBodyWeight] = useState<string>("");
  const [photoBase64, setPhotoBase64] = useState<string | null>(null);
  const [routineName, setRoutineName] = useState<string | null>(null);

  const [showSummary, setShowSummary] = useState(false);
  const [savedPRs, setSavedPRs] = useState<PRResult[]>([]);
  const [savedWorkoutId, setSavedWorkoutId] = useState<string | null>(null);
  const [motivation, setMotivation] = useState(getRandomMotivation);

  useEffect(() => {
    const routineId = searchParams.get("routine");
    if (!routineId || routineLoaded.current) return;
    routineLoaded.current = true;

    (async () => {
      const routine = await getRoutineExercisesAction(routineId);
      if (!routine) return;
      setRoutineName(routine.name);

      for (const re of routine.routine_exercises) {
        const lastSets = await getLastSessionSetsAction(re.exercise.id);
        const prefill =
          lastSets.length > 0
            ? lastSets
            : Array.from({ length: re.default_sets }, (_, i) => ({
                set_number: i + 1,
                reps: 0,
                weight_kg: null,
              }));
        addExercise(re.exercise, prefill);
      }

      const allExIds = routine.routine_exercises.map((re) => re.exercise.id);
      if (allExIds.length > 0) {
        const prs = await getPersonalRecordsForExercisesAction(allExIds);
        setExistingPRs(prs);
      }
    })();
  }, [searchParams, addExercise, setExistingPRs]);

  const handleSelectExercise = useCallback(
    async (exercise: Exercise) => {
      const lastSets = await getLastSessionSetsAction(exercise.id);
      addExercise(exercise, lastSets.length > 0 ? lastSets : undefined);

      const allExIds = [
        ...exercises.map((e) => e.exercise.id),
        exercise.id,
      ];
      const prs = await getPersonalRecordsForExercisesAction(allExIds);
      setExistingPRs(prs);
    },
    [addExercise, exercises, setExistingPRs]
  );

  const handleFinish = () => {
    if (exercises.length === 0) return;

    startSaving(async () => {
      const payload = {
        date: new Date(date).toISOString(),
        duration_minutes: duration ? parseInt(duration, 10) : null,
        notes: notes || null,
        overall_effort: effort,
        body_weight_kg: bodyWeight ? parseFloat(bodyWeight) : null,
        photo_base64: photoBase64,
        exercises: exercises.map((ex, i) => ({
          exercise_id: ex.exercise.id,
          exercise_name: ex.exercise.name,
          display_order: i,
          sets: ex.sets.map((s) => ({
            set_number: s.set_number,
            reps: s.reps,
            weight_kg: s.weight_kg,
            effort: s.effort,
            is_completed: s.is_completed,
          })),
        })),
      };

      try {
        const result = await saveWorkoutAction(payload);
        setSavedPRs(result.prs);
        setSavedWorkoutId(result.workoutId);
        setMotivation(getRandomMotivation());
        setShowSummary(true);
      } catch (err) {
        console.error("Failed to save workout:", err);
      }
    });
  };

  if (showSummary) {
    return (
      <div className="flex flex-col items-center gap-6 px-4 pt-8 pb-24">
        {/* Motivational hero */}
        <div className="flex flex-col items-center text-center gap-2 pt-4">
          <span className="text-6xl animate-bounce">{motivation.emoji}</span>
          <h1 className="text-3xl font-black bg-linear-to-r from-primary via-purple-400 to-pink-400 bg-clip-text text-transparent">
            {motivation.title}
          </h1>
          <p className="text-muted-foreground text-sm max-w-[280px]">
            {motivation.subtitle}
          </p>
        </div>

        {/* Summary card */}
        <div className="w-full rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-5 flex flex-col gap-4">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Workout Summary
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <SummaryItem
              icon="⏱"
              label="Duration"
              value={duration ? `${duration} min` : "—"}
            />
            <SummaryItem
              icon="📊"
              label="Volume"
              value={formatVolume(totalWorkoutVolume)}
            />
            <SummaryItem
              icon="🏋️"
              label="Exercises"
              value={String(exercises.length)}
            />
            <SummaryItem
              icon="🔢"
              label="Sets"
              value={String(exercises.reduce((s, e) => s + e.sets.length, 0))}
            />
          </div>
          {effort && (
            <div className="flex items-center justify-between pt-2 border-t border-border/50">
              <span className="text-xs text-muted-foreground">Effort</span>
              <div className="flex items-center gap-1">
                {Array.from({ length: effort }, (_, i) => (
                  <div
                    key={i}
                    className="h-2 w-2 rounded-full bg-primary"
                  />
                ))}
                {Array.from({ length: 10 - effort }, (_, i) => (
                  <div
                    key={i}
                    className="h-2 w-2 rounded-full bg-muted"
                  />
                ))}
                <span className="text-xs font-semibold ml-1">{effort}/10</span>
              </div>
            </div>
          )}
        </div>

        {/* PRs */}
        {savedPRs.length > 0 && (
          <div className="w-full flex flex-col gap-3">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
              <span>🏆</span> Personal Records
            </h2>
            {savedPRs.map((pr, i) => (
              <div
                key={i}
                className="flex items-center justify-between rounded-2xl border border-yellow-500/20 bg-linear-to-r from-yellow-500/10 to-orange-500/10 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-semibold">{pr.exercise_name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatPRType(pr.record_type)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-yellow-500">{pr.new_value}</p>
                  {pr.old_value !== null && (
                    <p className="text-xs text-muted-foreground">
                      was {pr.old_value}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <Button
          className="w-full h-14 text-base font-semibold rounded-2xl bg-linear-to-r from-primary to-purple-500 hover:opacity-90 transition-opacity"
          onClick={() => router.push("/feed")}
        >
          Back to Feed
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 px-4 pt-6 pb-24">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black">Log Workout</h1>
        {routineName && (
          <p className="text-sm text-primary font-medium mt-0.5">
            {routineName}
          </p>
        )}
      </div>

      {/* Date and Duration */}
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

      {/* Volume counter */}
      {totalWorkoutVolume > 0 && (
        <div className="rounded-2xl bg-linear-to-r from-primary/15 via-purple-500/10 to-pink-500/10 border border-primary/20 px-5 py-3 text-center">
          <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Total Volume</span>
          <p className="text-xl font-black bg-linear-to-r from-primary to-purple-400 bg-clip-text text-transparent">
            {formatVolume(totalWorkoutVolume)}
          </p>
        </div>
      )}

      {/* Exercise list */}
      <div className="flex flex-col gap-3">
        {exercises.map((ex) => (
          <ExerciseCard
            key={ex.localId}
            exercise={ex}
            onAddSet={addSet}
            onUpdateSet={updateSet}
            onRemoveSet={removeSet}
            onToggleSetComplete={toggleSetComplete}
            onRemoveExercise={removeExercise}
          />
        ))}
      </div>

      {/* Add exercise button */}
      <Button
        type="button"
        variant="outline"
        className="h-12 border-dashed border-primary/30 text-primary hover:bg-primary/5 rounded-2xl"
        onClick={() => setShowSearch(true)}
      >
        + Add Exercise
      </Button>

      {exercises.length > 0 && (
        <div className="flex flex-col gap-5">
          <div className="h-px bg-linear-to-r from-transparent via-border to-transparent" />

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

          <PhotoUpload onPhotoChange={setPhotoBase64} />

          <Button
            className="h-14 text-base font-bold rounded-2xl bg-linear-to-r from-primary to-purple-500 hover:opacity-90 transition-opacity shadow-lg shadow-primary/20"
            onClick={handleFinish}
            disabled={isSaving}
          >
            {isSaving ? "Saving..." : "Finish Workout"}
          </Button>
        </div>
      )}

      <ExerciseSearch
        open={showSearch}
        onClose={() => setShowSearch(false)}
        onSelect={handleSelectExercise}
      />
    </div>
  );
}

function SummaryItem({ icon, label, value }: { icon: string; label: string; value: string }) {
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

function formatPRType(type: string): string {
  const labels: Record<string, string> = {
    max_weight: "Max Weight",
    max_reps: "Max Reps",
    max_volume: "Max Volume",
    estimated_1rm: "Estimated 1RM",
    global_max_volume: "Global Max Volume",
    global_max_weight: "Global Heaviest Lift",
  };
  return labels[type] ?? type;
}

export function LogWorkoutScreen() {
  return (
    <Suspense fallback={<div className="px-4 pt-6 text-muted-foreground">Loading...</div>}>
      <LogWorkoutInner />
    </Suspense>
  );
}
