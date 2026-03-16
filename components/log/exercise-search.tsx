"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import type { Exercise } from "@/lib/types";
import { searchExercisesAction, getRecentExercisesAction } from "./exercise-search-actions";

type ExerciseSearchProps = {
  open: boolean;
  onClose: () => void;
  onSelect: (exercise: Exercise) => void;
};

const CATEGORIES = [
  "all",
  "chest",
  "back",
  "shoulders",
  "arms",
  "legs",
  "core",
  "cardio",
];

const categoryEmojis: Record<string, string> = {
  all: "🔍",
  chest: "💪",
  back: "🔙",
  shoulders: "🏋️",
  arms: "💪",
  legs: "🦵",
  core: "🎯",
  cardio: "❤️",
};

export function ExerciseSearch({ open, onClose, onSelect }: ExerciseSearchProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [recentExercises, setRecentExercises] = useState<Exercise[]>([]);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (open) {
      startTransition(async () => {
        const recent = await getRecentExercisesAction();
        setRecentExercises(recent);
      });
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      startTransition(async () => {
        const cat = category === "all" ? undefined : category;
        const results = await searchExercisesAction(query, cat);
        setExercises(results);
      });
    }, 150);
    return () => clearTimeout(timer);
  }, [query, category, open]);

  const handleSelect = useCallback(
    (exercise: Exercise) => {
      onSelect(exercise);
      onClose();
      setQuery("");
      setCategory("all");
    },
    [onSelect, onClose]
  );

  const showRecent = !query && category === "all" && recentExercises.length > 0;

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent side="bottom" className="h-[85vh] flex flex-col rounded-t-3xl">
        <SheetHeader className="pb-3">
          <SheetTitle className="text-lg font-black">Add Exercise</SheetTitle>
        </SheetHeader>

        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
          <Input
            placeholder="Search exercises..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="mb-3 pl-10 h-11 rounded-xl bg-secondary/50 border-border/50"
            autoFocus
          />
        </div>

        {/* Category filter */}
        <div className="flex gap-1.5 overflow-x-auto pb-3 -mx-1 px-1 no-scrollbar">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all active:scale-95 ${
                category === cat
                  ? "bg-primary text-primary-foreground shadow-sm shadow-primary/20"
                  : "bg-secondary/60 text-secondary-foreground hover:bg-secondary"
              }`}
              onClick={() => setCategory(cat)}
            >
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </button>
          ))}
        </div>

        {/* Exercise list */}
        <div className="flex-1 overflow-y-auto -mx-4 px-4">
          {showRecent && (
            <div className="mb-4">
              <h3 className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-2 px-1">
                Recently Used
              </h3>
              {recentExercises.map((ex) => (
                <ExerciseRow
                  key={ex.id}
                  exercise={ex}
                  onSelect={handleSelect}
                />
              ))}
            </div>
          )}

          {showRecent && (
            <h3 className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-2 px-1">
              All Exercises
            </h3>
          )}

          {isPending ? (
            <div className="py-12 text-center">
              <div className="inline-block h-6 w-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
          ) : exercises.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              No exercises found
            </div>
          ) : (
            exercises.map((ex) => (
              <ExerciseRow
                key={ex.id}
                exercise={ex}
                onSelect={handleSelect}
              />
            ))
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function ExerciseRow({
  exercise,
  onSelect,
}: {
  exercise: Exercise;
  onSelect: (ex: Exercise) => void;
}) {
  return (
    <button
      type="button"
      className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-left transition-all hover:bg-secondary/60 active:bg-secondary active:scale-[0.99]"
      onClick={() => onSelect(exercise)}
    >
      <div className="min-w-0">
        <p className="text-sm font-semibold truncate">{exercise.name}</p>
        <p className="text-[11px] text-muted-foreground truncate">
          {exercise.primary_muscle}
          {exercise.secondary_muscles.length > 0 &&
            ` · ${exercise.secondary_muscles.join(", ")}`}
        </p>
      </div>
      <div className="flex items-center gap-1.5 shrink-0 ml-2">
        {exercise.type !== "weighted" && (
          <span className="text-[10px] text-muted-foreground/70 font-medium px-2 py-0.5 rounded-full bg-secondary/60">
            {exercise.type === "bodyweight_weighted"
              ? "BW+"
              : exercise.type === "bodyweight"
              ? "BW"
              : exercise.type === "cardio"
              ? "Cardio"
              : exercise.type}
          </span>
        )}
        <svg className="h-3.5 w-3.5 text-muted-foreground/40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path d="M12 5v14M5 12h14" />
        </svg>
      </div>
    </button>
  );
}
