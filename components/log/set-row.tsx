"use client";

import { useSwipeable } from "react-swipeable";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import type { SetLocal } from "@/lib/types";
import { setVolume } from "@/lib/pr-engine/formulas";
import { useState } from "react";

type SetRowProps = {
  set: SetLocal & { isPR?: boolean; prTypes?: string[] };
  exerciseLocalId: string;
  showWeight: boolean;
  onUpdate: (
    exerciseLocalId: string,
    setLocalId: string,
    updates: Partial<SetLocal>
  ) => void;
  onRemove: (exerciseLocalId: string, setLocalId: string) => void;
  onToggleComplete: (exerciseLocalId: string, setLocalId: string) => void;
};

export function SetRow({
  set,
  exerciseLocalId,
  showWeight,
  onUpdate,
  onRemove,
  onToggleComplete,
}: SetRowProps) {
  const [swipeOffset, setSwipeOffset] = useState(0);

  const handlers = useSwipeable({
    onSwipedLeft: () => {
      onRemove(exerciseLocalId, set.localId);
      setSwipeOffset(0);
    },
    onSwipedRight: () => {
      onToggleComplete(exerciseLocalId, set.localId);
      setSwipeOffset(0);
    },
    onSwiping: (e) => setSwipeOffset(e.deltaX),
    onTouchEndOrOnMouseUp: () => setSwipeOffset(0),
    trackMouse: false,
    trackTouch: true,
    delta: 50,
  });

  const vol = setVolume(set.weight_kg, set.reps);

  return (
    <div {...handlers} className="relative overflow-hidden rounded-xl">
      {/* Swipe background indicators */}
      <div className="absolute inset-0 flex items-center justify-between px-4">
        <span className="text-xs font-semibold text-green-400">
          {swipeOffset > 30 ? "✓ Done" : ""}
        </span>
        <span className="text-xs font-semibold text-red-400">
          {swipeOffset < -30 ? "✕ Delete" : ""}
        </span>
      </div>

      <div
        className={cn(
          "relative flex items-center gap-2 rounded-xl bg-secondary/40 px-3 py-2.5 transition-all",
          set.is_completed && "bg-primary/10 ring-1 ring-primary/20"
        )}
        style={{
          transform: `translateX(${Math.max(-80, Math.min(80, swipeOffset * 0.4))}px)`,
        }}
      >
        {/* Set number */}
        <span className="w-6 shrink-0 text-center text-xs font-bold text-muted-foreground">
          {set.set_number}
        </span>

        {/* Weight input */}
        {showWeight && (
          <>
            <input
              type="text"
              inputMode="decimal"
              placeholder="0"
              value={set.weight_kg ?? ""}
              onChange={(e) => {
                const val = e.target.value;
                onUpdate(exerciseLocalId, set.localId, {
                  weight_kg: val === "" ? null : parseFloat(val) || 0,
                });
              }}
              className="h-9 w-16 rounded-lg border border-border/50 bg-background/60 px-2 text-center text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 transition-all"
            />
            <span className="text-xs text-muted-foreground font-medium">×</span>
          </>
        )}

        {/* Reps input */}
        <input
          type="text"
          inputMode="numeric"
          placeholder="0"
          value={set.reps || ""}
          onChange={(e) => {
            const val = e.target.value;
            onUpdate(exerciseLocalId, set.localId, {
              reps: val === "" ? 0 : parseInt(val, 10) || 0,
            });
          }}
          className="h-9 w-14 rounded-lg border border-border/50 bg-background/60 px-2 text-center text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 transition-all"
        />

        {/* Volume */}
        {vol > 0 && (
          <span className="text-[11px] text-muted-foreground min-w-12 text-right font-medium">
            {vol}kg
          </span>
        )}

        {/* PR badge */}
        {set.isPR && (
          <Badge
            variant="secondary"
            className="text-[10px] px-1.5 py-0 bg-linear-to-r from-yellow-500/20 to-orange-500/20 text-yellow-400 border-yellow-500/30 font-bold"
          >
            🏆 PR
          </Badge>
        )}

        {/* Complete button */}
        <button
          type="button"
          onClick={() => onToggleComplete(exerciseLocalId, set.localId)}
          className={cn(
            "ml-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition-all",
            set.is_completed
              ? "border-primary bg-primary text-primary-foreground scale-110"
              : "border-muted-foreground/20 text-muted-foreground/40 hover:border-primary/40"
          )}
        >
          {set.is_completed && (
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}>
              <path d="M5 13l4 4L19 7" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}
