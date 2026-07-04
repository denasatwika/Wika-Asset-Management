"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

const COLORS = {
  buy: "#1F7A5C",
  hold: "#B2790E",
  sell: "#A63B32",
};

interface SectorRow {
  sector: string | null;
  buyCount: number;
  holdCount: number;
  sellCount: number;
}

export function SectorAllocationChart({ data }: { data: SectorRow[] }) {
  const chartData = data.map((d) => ({
    sector: d.sector ?? "Lainnya",
    Buy: Number(d.buyCount),
    Hold: Number(d.holdCount),
    Sell: Number(d.sellCount),
  }));

  return (
    <ResponsiveContainer width="100%" height={Math.max(260, chartData.length * 34)}>
      <BarChart data={chartData} layout="vertical" margin={{ left: 8, right: 16 }}>
        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#DDE2E8" />
        <XAxis type="number" tick={{ fontSize: 11, fill: "#2A3C57" }} />
        <YAxis
          type="category"
          dataKey="sector"
          width={140}
          tick={{ fontSize: 11, fill: "#101A2C" }}
        />
        <Tooltip
          contentStyle={{
            borderRadius: 8,
            border: "1px solid #DDE2E8",
            fontSize: 12,
            fontFamily: "var(--font-mono)",
          }}
        />
        <Bar dataKey="Buy" stackId="a" fill={COLORS.buy} radius={[0, 0, 0, 0]} />
        <Bar dataKey="Hold" stackId="a" fill={COLORS.hold} />
        <Bar dataKey="Sell" stackId="a" fill={COLORS.sell} radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
