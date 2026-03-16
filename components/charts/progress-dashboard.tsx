"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { VolumeChart } from "./volume-chart";
import { BodyWeightChart } from "./body-weight-chart";
import { WorkoutsPerWeek } from "./workouts-per-week";
import { MuscleFrequency } from "./muscle-frequency";
import { MaxWeightChart } from "./max-weight-chart";
import {
  getVolumeOverTime,
  getBodyWeightOverTime,
  getWorkoutsPerWeek,
  getMuscleGroupFrequency,
  getMaxWeightOverTime,
  getExercisesForCharts,
  type ChartDataPoint,
  type PieDataPoint,
} from "@/app/progress/actions";

const DATE_RANGES = [
  { label: "30d", days: 30 },
  { label: "90d", days: 90 },
  { label: "1yr", days: 365 },
  { label: "All", days: null },
] as const;

export function ProgressDashboard() {
  const [range, setRange] = useState<number | null>(90);
  const [isPending, startTransition] = useTransition();

  const [volumeData, setVolumeData] = useState<ChartDataPoint[]>([]);
  const [bodyWeightData, setBodyWeightData] = useState<ChartDataPoint[]>([]);
  const [workoutsData, setWorkoutsData] = useState<ChartDataPoint[]>([]);
  const [muscleData, setMuscleData] = useState<PieDataPoint[]>([]);

  const [exercises, setExercises] = useState<{ id: string; name: string }[]>([]);
  const [selectedExercise, setSelectedExercise] = useState<string | null>(null);
  const [maxWeightData, setMaxWeightData] = useState<ChartDataPoint[]>([]);

  const loadData = useCallback(
    (days: number | null) => {
      startTransition(async () => {
        const [vol, bw, wk, muscle, exList] = await Promise.all([
          getVolumeOverTime(days),
          getBodyWeightOverTime(days),
          getWorkoutsPerWeek(days),
          getMuscleGroupFrequency(days),
          getExercisesForCharts(),
        ]);
        setVolumeData(vol);
        setBodyWeightData(bw);
        setWorkoutsData(wk);
        setMuscleData(muscle);
        setExercises(exList);

        if (exList.length > 0) {
          const exId = selectedExercise ?? exList[0].id;
          setSelectedExercise(exId);
          const mw = await getMaxWeightOverTime(days, exId);
          setMaxWeightData(mw);
        }
      });
    },
    [selectedExercise]
  );

  useEffect(() => {
    loadData(range);
  }, [range]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleExerciseChange = (exId: string) => {
    setSelectedExercise(exId);
    startTransition(async () => {
      const data = await getMaxWeightOverTime(range, exId);
      setMaxWeightData(data);
    });
  };

  return (
    <div className="flex flex-col gap-4 pb-24">
      {/* Date range filter */}
      <div className="flex gap-1.5">
        {DATE_RANGES.map((r) => (
          <button
            key={r.label}
            type="button"
            className={`flex-1 rounded-xl px-3 py-2 text-xs font-semibold transition-all active:scale-95 ${
              range === r.days
                ? "bg-primary text-primary-foreground shadow-sm shadow-primary/20"
                : "bg-secondary/60 text-secondary-foreground hover:bg-secondary"
            }`}
            onClick={() => setRange(r.days)}
          >
            {r.label}
          </button>
        ))}
      </div>

      {isPending && (
        <div className="flex justify-center py-6">
          <div className="h-6 w-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
        </div>
      )}

      <ChartCard title="Total Volume Over Time">
        <VolumeChart data={volumeData} />
      </ChartCard>

      {exercises.length > 0 && (
        <ChartCard title="Max Weight Over Time">
          <select
            className="w-full rounded-xl border border-border/50 bg-secondary/40 px-3 py-2 text-xs mb-3 focus:outline-none focus:ring-2 focus:ring-primary/40"
            value={selectedExercise ?? ""}
            onChange={(e) => handleExerciseChange(e.target.value)}
          >
            {exercises.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.name}
              </option>
            ))}
          </select>
          <MaxWeightChart data={maxWeightData} />
        </ChartCard>
      )}

      <ChartCard title="Body Weight Over Time">
        <BodyWeightChart data={bodyWeightData} />
      </ChartCard>

      <ChartCard title="Workouts Per Week">
        <WorkoutsPerWeek data={workoutsData} />
      </ChartCard>

      <ChartCard title="Muscle Group Frequency">
        <MuscleFrequency data={muscleData} />
      </ChartCard>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-4">
      <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">
        {title}
      </h3>
      {children}
    </div>
  );
}
