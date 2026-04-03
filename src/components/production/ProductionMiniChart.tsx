"use client";

import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

interface DayData {
  date: string;
  productionRate: number;
  thi: number;
}

interface ProductionMiniChartProps {
  data: DayData[];
}

export default function ProductionMiniChart({
  data,
}: ProductionMiniChartProps) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow dark:bg-zinc-900">
      <h3 className="mb-3 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
        ผลผลิต 7 วันย้อนหลัง
      </h3>
      <ResponsiveContainer width="100%" height={200}>
        <ComposedChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
          <XAxis dataKey="date" tick={{ fontSize: 10 }} stroke="#a1a1aa" />
          <YAxis
            yAxisId="rate"
            tick={{ fontSize: 10 }}
            stroke="#a1a1aa"
            unit="%"
            domain={[0, 100]}
          />
          <YAxis
            yAxisId="thi"
            orientation="right"
            tick={{ fontSize: 10 }}
            stroke="#a1a1aa"
            domain={[60, 90]}
            hide
          />
          <Tooltip
            contentStyle={{
              fontSize: 12,
              borderRadius: 8,
              border: "none",
              boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
            }}
            formatter={((val: number | string, name: string) => {
              const v = typeof val === "number" ? val : parseFloat(String(val));
              return [
                name === "thi" ? v.toFixed(1) : `${v.toFixed(1)}%`,
                name === "thi" ? "THI" : "อัตราการไข่",
              ];
            }) as never}
          />
          <Bar
            yAxisId="rate"
            dataKey="productionRate"
            fill="#3b82f6"
            radius={[4, 4, 0, 0]}
            barSize={24}
            name="อัตราการไข่"
          />
          <Line
            yAxisId="thi"
            type="monotone"
            dataKey="thi"
            stroke="#ef4444"
            strokeWidth={2}
            dot={{ r: 3, fill: "#ef4444" }}
            name="thi"
          />
        </ComposedChart>
      </ResponsiveContainer>
      <div className="mt-2 flex justify-center gap-4 text-xs text-zinc-500 dark:text-zinc-400">
        <span className="flex items-center gap-1">
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-blue-500" />
          อัตราการไข่ (%)
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-0.5 w-4 bg-red-500" />
          THI
        </span>
      </div>
    </div>
  );
}
