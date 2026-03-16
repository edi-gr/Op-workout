"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { format, parseISO } from "date-fns";
import type { ChartDataPoint } from "@/app/progress/actions";
import { CHART_COLORS, chartTooltipStyle, axisStroke, gridStroke } from "./chart-theme";

export function WorkoutsPerWeek({ data }: { data: ChartDataPoint[] }) {
  if (data.length === 0) {
    return (
      <div className="flex h-[200px] items-center justify-center text-sm text-muted-foreground">
        No data yet
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 10, fill: axisStroke }}
          tickFormatter={(d) => format(parseISO(d), "d MMM")}
          stroke={axisStroke}
        />
        <YAxis
          tick={{ fontSize: 10, fill: axisStroke }}
          allowDecimals={false}
          stroke={axisStroke}
          width={30}
        />
        <Tooltip
          contentStyle={chartTooltipStyle}
          labelFormatter={(d) => `Week of ${format(parseISO(d as string), "d MMM")}`}
          formatter={(v) => [v, "Workouts"]}
        />
        <Bar
          dataKey="value"
          fill={CHART_COLORS[3]}
          radius={[6, 6, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
