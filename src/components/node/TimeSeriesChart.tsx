"use client";

import { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface TimeSeriesChartProps {
  data: Record<string, unknown>[];
  dataKey: string | string[];
  title: string;
  unit: string;
  color: string | string[];
}

const TIME_RANGES = ["1h", "6h", "24h", "7d"] as const;
type TimeRange = (typeof TIME_RANGES)[number];

export default function TimeSeriesChart({
  data,
  dataKey,
  title,
  unit,
  color,
}: TimeSeriesChartProps) {
  const [range, setRange] = useState<TimeRange>("24h");

  const keys = Array.isArray(dataKey) ? dataKey : [dataKey];
  const colors = Array.isArray(color) ? color : [color];

  // Filter data by selected range (mock: just slice proportionally)
  const rangeSlice: Record<TimeRange, number> = {
    "1h": Math.max(1, Math.floor(data.length / 168)),
    "6h": Math.max(1, Math.floor(data.length / 28)),
    "24h": Math.max(1, Math.floor(data.length / 7)),
    "7d": data.length,
  };
  const sliced = data.slice(-rangeSlice[range]);

  return (
    <div className="rounded-2xl bg-white p-4 shadow dark:bg-zinc-900">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          {title}
        </h3>
        <div className="flex gap-1">
          {TIME_RANGES.map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`rounded-md px-2 py-0.5 text-xs font-medium transition ${
                range === r
                  ? "bg-blue-600 text-white"
                  : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={sliced}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
          <XAxis
            dataKey="time"
            tick={{ fontSize: 10 }}
            stroke="#a1a1aa"
          />
          <YAxis
            tick={{ fontSize: 10 }}
            stroke="#a1a1aa"
            unit={` ${unit}`}
          />
          <Tooltip
            contentStyle={{
              fontSize: 12,
              borderRadius: 8,
              border: "none",
              boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
            }}
          />
          {keys.map((k, i) => (
            <Line
              key={k}
              type="monotone"
              dataKey={k}
              stroke={colors[i % colors.length]}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
