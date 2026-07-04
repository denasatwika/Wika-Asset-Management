"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine,
} from "recharts";
import { formatDate } from "@/lib/format";

interface HistoryRow {
  date: string | Date;
  close: string | number | null;
  rsi14: string | number | null;
}

function toChartData(rows: HistoryRow[]) {
  return rows.map((r) => ({
    date: typeof r.date === "string" ? r.date : r.date.toISOString(),
    close: Number(r.close ?? 0),
    rsi14: r.rsi14 != null ? Number(r.rsi14) : null,
  }));
}

export function PriceChart({ rows }: { rows: HistoryRow[] }) {
  const data = toChartData(rows);

  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ left: 8, right: 16, top: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#DDE2E8" />
        <XAxis
          dataKey="date"
          tickFormatter={(v) => formatDate(v)}
          tick={{ fontSize: 10, fill: "#2A3C57" }}
          minTickGap={40}
        />
        <YAxis
          domain={["auto", "auto"]}
          tick={{ fontSize: 10, fill: "#2A3C57" }}
          width={70}
        />
        <Tooltip
          labelFormatter={(v) => formatDate(v as string)}
          contentStyle={{ borderRadius: 8, border: "1px solid #DDE2E8", fontSize: 12 }}
        />
        <Line type="monotone" dataKey="close" stroke="#1F3F73" dot={false} strokeWidth={1.75} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function RsiChart({ rows }: { rows: HistoryRow[] }) {
  const data = toChartData(rows);

  return (
    <ResponsiveContainer width="100%" height={140}>
      <LineChart data={data} margin={{ left: 8, right: 16, top: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#DDE2E8" />
        <XAxis
          dataKey="date"
          tickFormatter={(v) => formatDate(v)}
          tick={{ fontSize: 10, fill: "#2A3C57" }}
          minTickGap={40}
        />
        <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "#2A3C57" }} width={30} />
        <ReferenceLine y={70} stroke="#A63B32" strokeDasharray="4 4" />
        <ReferenceLine y={30} stroke="#1F7A5C" strokeDasharray="4 4" />
        <Tooltip
          labelFormatter={(v) => formatDate(v as string)}
          contentStyle={{ borderRadius: 8, border: "1px solid #DDE2E8", fontSize: 12 }}
        />
        <Line type="monotone" dataKey="rsi14" stroke="#B2790E" dot={false} strokeWidth={1.5} />
      </LineChart>
    </ResponsiveContainer>
  );
}
