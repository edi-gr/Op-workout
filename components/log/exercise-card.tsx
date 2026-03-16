"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SetRow } from "./set-row";
import { formatVolume } from "@/lib/utils/format";
import type { SetLocal, WorkoutExerciseLocal } from "@/lib/types";

type ExerciseCardProps = {
  exercise: WorkoutExerciseLocal & {
    sets: (SetLocal & { isPR?: boolean; prTypes?: string[] })[];
    totalVolume: number;
  };
  onAddSet: (exerciseLocalId: string) => void;
  onUpdateSet: (
    exerciseLocalId: string,
    setLocalId: string,
    updates: Partial<SetLocal>,
  ) => void;
  onRemoveSet: (exerciseLocalId: string, setLocalId: string) => void;
  onToggleSetComplete: (exerciseLocalId: string, setLocalId: string) => void;
  onRemoveExercise: (exerciseLocalId: string) => void;
};

export function ExerciseCard({
  exercise,
  onAddSet,
  onUpdateSet,
  onRemoveSet,
  onToggleSetComplete,
  onRemoveExercise,
}: ExerciseCardProps) {
  const [collapsed, setCollapsed] = useState(false);
  const showWeight = exercise.exercise.type !== "bodyweight";

  return (
    <div className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden">
      {/* Header */}
      <button
        type="button"
        className="flex w-full items-center justify-between px-4 py-3.5 text-left"
        onClick={() => setCollapsed(!collapsed)}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-8 w-8 rounded-lg bg-primary/15 flex items-center justify-center shrink-0">
            <span className="text-xs font-bold text-primary">
              {exercise.sets.length}
            </span>
          </div>
          <div className="min-w-0">
            <span className="font-bold text-sm truncate block">
              {exercise.exercise.name}
            </span>
            <span className="text-[10px] text-muted-foreground">
              {exercise.exercise.primary_muscle}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0 ml-2">
          {exercise.totalVolume > 0 && (
            <span className="text-xs font-semibold text-primary/80">
              {formatVolume(exercise.totalVolume)}
            </span>
          )}
          <svg
            className={cn(
              "h-4 w-4 text-muted-foreground transition-transform duration-200",
              collapsed && "-rotate-90",
            )}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </div>
      </button>

      {!collapsed && (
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

          {exercise.sets.map((set) => (
            <SetRow
              key={set.localId}
              set={set}
              exerciseLocalId={exercise.localId}
              showWeight={showWeight}
              onUpdate={onUpdateSet}
              onRemove={onRemoveSet}
              onToggleComplete={onToggleSetComplete}
            />
          ))}

          <div className="flex items-center gap-2 mt-1.5 px-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 text-xs text-primary hover:text-primary hover:bg-primary/10 rounded-xl"
              onClick={() => onAddSet(exercise.localId)}
            >
              + Add Set
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 text-xs text-destructive/70 hover:text-destructive hover:bg-destructive/10 ml-auto rounded-xl"
              onClick={() => onRemoveExercise(exercise.localId)}
            >
              Remove
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
