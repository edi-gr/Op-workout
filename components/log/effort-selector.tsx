"use client";

import { cn } from "@/lib/utils";

type EffortSelectorProps = {
  value: number | null;
  onChange: (value: number) => void;
};

const effortColors: Record<number, string> = {
  1: "bg-green-500/20 text-green-400 border-green-500/30",
  2: "bg-green-500/20 text-green-400 border-green-500/30",
  3: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  4: "bg-teal-500/20 text-teal-400 border-teal-500/30",
  5: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  6: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  7: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  8: "bg-orange-600/20 text-orange-400 border-orange-600/30",
  9: "bg-red-500/20 text-red-400 border-red-500/30",
  10: "bg-red-600/25 text-red-400 border-red-500/40",
};

export function EffortSelector({ value, onChange }: EffortSelectorProps) {
  return (
    <div className="flex flex-col gap-2.5">
      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
        Overall Effort (RPE)
      </span>
      <div className="flex gap-1.5">
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={cn(
              "flex h-10 w-full items-center justify-center rounded-xl border text-sm font-bold transition-all active:scale-95",
              value === n
                ? effortColors[n]
                : "border-border/50 bg-secondary/40 text-muted-foreground hover:bg-secondary"
            )}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="flex justify-between text-[10px] text-muted-foreground px-1 font-medium">
        <span>Easy</span>
        <span>Max Effort</span>
      </div>
    </div>
  );
}
