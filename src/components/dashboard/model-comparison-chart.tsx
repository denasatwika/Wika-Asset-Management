"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";

export function ModelComparisonChart({
  data,
}: {
  data: { model: string; accuracy: number; strategyReturn: number }[];
}) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ left: 8, right: 16, top: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#DDE2E8" />
        <XAxis dataKey="model" tick={{ fontSize: 11, fill: "#101A2C" }} />
        <YAxis
          yAxisId="left"
          tickFormatter={(v) => `${(v * 100).toFixed(0)}%`}
          tick={{ fontSize: 10, fill: "#2A3C57" }}
        />
        <Tooltip
          formatter={(value: number) => `${(value * 100).toFixed(2)}%`}
          contentStyle={{ borderRadius: 8, border: "1px solid #DDE2E8", fontSize: 12 }}
        />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar yAxisId="left" dataKey="accuracy" name="Agreement vs aktual" fill="#1F3F73" radius={[4, 4, 0, 0]} />
        <Bar
          yAxisId="left"
          dataKey="strategyReturn"
          name="Rata-rata return strategi"
          fill="#1F7A5C"
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
