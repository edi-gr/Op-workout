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

export function VolumeChart({ data }: { data: ChartDataPoint[] }) {
  if (data.length === 0) {
    return <EmptyChart />;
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
          tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}t` : `${v}`)}
          stroke={axisStroke}
          width={40}
        />
        <Tooltip
          contentStyle={chartTooltipStyle}
          labelFormatter={(d) => format(parseISO(d as string), "d MMM yyyy")}
          formatter={(v) => [`${Number(v).toLocaleString()}kg`, "Volume"]}
        />
        <Line
          type="monotone"
          dataKey="value"
          stroke={CHART_COLORS[0]}
          strokeWidth={2.5}
          dot={false}
          activeDot={{ r: 5, fill: CHART_COLORS[0] }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

function EmptyChart() {
  return (
    <div className="flex h-[200px] items-center justify-center text-sm text-muted-foreground">
      No data yet
    </div>
  );
}
