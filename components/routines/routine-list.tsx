"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { Routine } from "@/lib/types";

type RoutineListProps = {
  routines: Routine[];
};

export function RoutineList({ routines }: RoutineListProps) {
  return (
    <div className="flex flex-col gap-4">
      <Link href="/routines/new">
        <Button
          variant="outline"
          className="w-full h-12 border-dashed border-primary/30 text-primary hover:bg-primary/5 rounded-2xl"
        >
          + New Routine
        </Button>
      </Link>

      {routines.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-linear-to-br from-primary/20 to-purple-500/20 mb-5">
            <span className="text-4xl">📋</span>
          </div>
          <p className="text-lg font-bold">No routines yet</p>
          <p className="text-sm text-muted-foreground mt-1 max-w-[250px]">
            Create a routine to pre-load exercises and log workouts faster
          </p>
        </div>
      ) : (
        routines.map((routine) => (
          <RoutineCard key={routine.id} routine={routine} />
        ))
      )}
    </div>
  );
}

function RoutineCard({ routine }: { routine: Routine }) {
  return (
    <div className="group rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden transition-all hover:bg-card active:scale-[0.99]">
      <div className="flex items-stretch">
        {/* Main content — tapping opens edit */}
        <Link href={`/routines/${routine.id}`} className="flex-1 p-4 min-w-0">
          <p className="font-bold text-sm">{routine.name}</p>
          {routine.notes && (
            <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
              {routine.notes}
            </p>
          )}
        </Link>

        {/* Start button — navigates to /log?routine=id */}
        <Link
          href={`/log?routine=${routine.id}`}
          className="flex items-center px-5 border-l border-border/30 bg-linear-to-r from-primary/10 to-primary/5 hover:from-primary/20 hover:to-primary/10 transition-colors"
        >
          <div className="flex items-center gap-1.5 text-primary font-semibold text-sm">
            <PlayIcon />
            Start
          </div>
        </Link>
      </div>
    </div>
  );
}

function PlayIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}
