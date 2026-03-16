"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { format, parseISO } from "date-fns";
import type { ChartDataPoint } from "@/app/progress/actions";
import { CHART_COLORS, chartTooltipStyle, axisStroke, gridStroke } from "./chart-theme";

export function MaxWeightChart({ data }: { data: ChartDataPoint[] }) {
  if (data.length === 0) {
    return (
      <div className="flex h-[200px] items-center justify-center text-sm text-muted-foreground">
        No data yet
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 10, fill: axisStroke }}
          tickFormatter={(d) => format(parseISO(d), "d MMM")}
          stroke={axisStroke}
        />
        <YAxis
          tick={{ fontSize: 10, fill: axisStroke }}
          tickFormatter={(v) => `${v}kg`}
          stroke={axisStroke}
          width={45}
        />
        <Tooltip
          contentStyle={chartTooltipStyle}
          labelFormatter={(d) => format(parseISO(d as string), "d MMM yyyy")}
          formatter={(v) => [`${v}kg`, "Max Weight"]}
        />
        <Line
          type="monotone"
          dataKey="value"
          stroke={CHART_COLORS[1]}
          strokeWidth={2.5}
          dot={false}
          activeDot={{ r: 5, fill: CHART_COLORS[1] }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
