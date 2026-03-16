"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatDuration, formatVolume } from "@/lib/utils/format";
import type { Workout } from "@/lib/types";
import { format, parseISO } from "date-fns";

type FeedListProps = {
  workouts: Workout[];
};

export function FeedList({ workouts }: FeedListProps) {
  if (workouts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-linear-to-br from-primary/20 to-purple-500/20 mb-5">
          <span className="text-4xl">🏋️</span>
        </div>
        <p className="text-lg font-bold">No workouts yet</p>
        <p className="text-sm text-muted-foreground mt-1 max-w-[250px]">
          Tap the + button to log your first workout and start tracking your gains
        </p>
      </div>
    );
  }

  const groups = new Map<string, Workout[]>();
  for (const w of workouts) {
    const d = parseISO(w.date);
    const key = format(d, "MMMM yyyy");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(w);
  }

  return (
    <div className="flex flex-col gap-6">
      {Array.from(groups.entries()).map(([month, items]) => (
        <div key={month} className="flex flex-col gap-2.5">
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest px-1">
            {month}
          </h2>
          {items.map((workout) => (
            <WorkoutCard key={workout.id} workout={workout} />
          ))}
        </div>
      ))}
    </div>
  );
}

function WorkoutCard({ workout }: { workout: Workout }) {
  const d = parseISO(workout.date);
  const dayOfWeek = format(d, "EEE");
  const dayNum = format(d, "d");

  return (
    <Link href={`/feed/${workout.id}`}>
      <div className="group flex gap-3.5 rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-4 transition-all hover:bg-card active:scale-[0.98]">
        {/* Day badge */}
        <div className="flex flex-col items-center justify-center w-12 shrink-0">
          <span className="text-[10px] font-semibold text-muted-foreground uppercase">
            {dayOfWeek}
          </span>
          <span className="text-xl font-black leading-tight">{dayNum}</span>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-bold truncate">
              {formatDate(workout.date)}
            </span>
            {workout.overall_effort && (
              <Badge
                variant="outline"
                className="text-[10px] shrink-0 border-primary/30 text-primary"
              >
                RPE {workout.overall_effort}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            {workout.duration_minutes && (
              <span className="flex items-center gap-1">
                <ClockIcon />
                {formatDuration(workout.duration_minutes)}
              </span>
            )}
            {workout.body_weight_kg && (
              <span className="flex items-center gap-1">
                <ScaleIcon />
                {workout.body_weight_kg}kg
              </span>
            )}
          </div>

          {workout.notes && (
            <p className="text-xs text-muted-foreground/80 line-clamp-1 mt-0.5">
              {workout.notes}
            </p>
          )}
        </div>

        {/* Chevron */}
        <div className="flex items-center text-muted-foreground/40 group-hover:text-muted-foreground transition-colors">
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M9 18l6-6-6-6" />
          </svg>
        </div>
      </div>
    </Link>
  );
}

function ClockIcon() {
  return (
    <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </svg>
  );
}

function ScaleIcon() {
  return (
    <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M12 3v17" />
      <path d="M5 8l7-5 7 5" />
      <circle cx="5" cy="14" r="3" />
      <circle cx="19" cy="14" r="3" />
    </svg>
  );
}
