"use client";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";
import type { PieDataPoint } from "@/app/progress/actions";
import { CHART_COLORS, chartTooltipStyle } from "./chart-theme";

export function MuscleFrequency({ data }: { data: PieDataPoint[] }) {
  if (data.length === 0) {
    return (
      <div className="flex h-[250px] items-center justify-center text-sm text-muted-foreground">
        No data yet
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={250}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={50}
          outerRadius={80}
          paddingAngle={2}
          dataKey="value"
          nameKey="name"
          label={(entry: any) =>
            entry?.name ? `${entry.name} ${(entry.percent * 100).toFixed(0)}%` : ""
          }
          labelLine={false}
          fontSize={10}
          fill="#fff"
        >
          {data.map((_, i) => (
            <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={chartTooltipStyle}
          formatter={(v) => [`${v} sets`, "Sets"]}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
