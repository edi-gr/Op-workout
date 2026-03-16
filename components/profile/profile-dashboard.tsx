"use client";

import { useEffect, useState, useTransition } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatVolume, formatDuration } from "@/lib/utils/format";
import {
  getStats,
  getBodyMeasurementsAction,
  addBodyMeasurementAction,
  deleteBodyMeasurementAction,
  type Stats,
} from "@/app/profile/actions";
import type { BodyMeasurement } from "@/lib/types";

export function ProfileDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [measurements, setMeasurements] = useState<BodyMeasurement[]>([]);
  const [isPending, startTransition] = useTransition();

  // Add measurement form
  const [weight, setWeight] = useState("");
  const [measureDate, setMeasureDate] = useState(
    () => new Date().toISOString().split("T")[0]
  );
  const [measureNotes, setMeasureNotes] = useState("");

  useEffect(() => {
    startTransition(async () => {
      const [s, m] = await Promise.all([
        getStats(),
        getBodyMeasurementsAction(),
      ]);
      setStats(s);
      setMeasurements(m);
    });
  }, []);

  const handleAddMeasurement = () => {
    const w = parseFloat(weight);
    if (!w || w <= 0) return;

    startTransition(async () => {
      await addBodyMeasurementAction(w, measureDate, measureNotes || null);
      const m = await getBodyMeasurementsAction();
      setMeasurements(m);
      setWeight("");
      setMeasureNotes("");
    });
  };

  const handleDeleteMeasurement = (id: string) => {
    startTransition(async () => {
      await deleteBodyMeasurementAction(id);
      setMeasurements((prev) => prev.filter((m) => m.id !== id));
    });
  };

  return (
    <div className="flex flex-col gap-4 pb-24">
      {/* Streaks */}
      {stats && (
        <>
          <div className="grid grid-cols-3 gap-2">
            <StreakCard
              label="Day Streak"
              value={stats.dayStreak}
              unit="days"
            />
            <StreakCard
              label="Week Streak"
              value={stats.weekStreak}
              unit="weeks"
            />
            <StreakCard
              label="Month Streak"
              value={stats.monthStreak}
              unit="months"
            />
          </div>

          <Card className="p-4">
            <h3 className="text-sm font-semibold mb-3">All-Time Stats</h3>
            <div className="grid grid-cols-2 gap-3">
              <StatItem label="Total Workouts" value={String(stats.totalWorkouts)} />
              <StatItem
                label="Days Trained"
                value={String(stats.totalDaysTrained)}
              />
              <StatItem
                label="Total Volume"
                value={formatVolume(stats.totalVolume)}
              />
              <StatItem
                label="Longest Workout"
                value={formatDuration(stats.longestWorkout)}
              />
              {stats.favouriteExercise && (
                <StatItem
                  label="Favourite Exercise"
                  value={stats.favouriteExercise}
                />
              )}
            </div>
          </Card>
        </>
      )}

      {/* Body Measurements */}
      <h2 className="text-lg font-semibold mt-2">Body Weight Log</h2>

      <Card className="p-4 flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="text"
            inputMode="decimal"
            placeholder="Weight (kg)"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
          />
          <Input
            type="date"
            value={measureDate}
            onChange={(e) => setMeasureDate(e.target.value)}
          />
        </div>
        <Input
          placeholder="Notes (optional)"
          value={measureNotes}
          onChange={(e) => setMeasureNotes(e.target.value)}
        />
        <Button
          onClick={handleAddMeasurement}
          disabled={isPending || !weight}
          className="h-10"
        >
          Log Weight
        </Button>
      </Card>

      {measurements.length > 0 && (
        <div className="flex flex-col gap-1.5">
          {measurements.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between rounded-lg border border-border px-4 py-2.5"
            >
              <div>
                <p className="text-sm font-medium">{m.weight_kg}kg</p>
                <p className="text-xs text-muted-foreground">
                  {m.date}
                  {m.notes && ` · ${m.notes}`}
                </p>
              </div>
              <button
                type="button"
                className="text-destructive text-xs hover:underline"
                onClick={() => handleDeleteMeasurement(m.id)}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function StreakCard({
  label,
  value,
  unit,
}: {
  label: string;
  value: number;
  unit: string;
}) {
  return (
    <Card className="p-3 text-center">
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
        {label}
      </p>
    </Card>
  );
}

function StatItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-semibold">{value}</p>
    </div>
  );
}
