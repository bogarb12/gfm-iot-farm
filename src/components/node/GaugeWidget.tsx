"use client";

import { useMemo } from "react";

interface Threshold {
  value: number;
  color: string;
}

interface GaugeWidgetProps {
  value: number;
  unit: string;
  label: string;
  min: number;
  max: number;
  thresholds: Threshold[];
}

export default function GaugeWidget({
  value,
  unit,
  label,
  min,
  max,
  thresholds,
}: GaugeWidgetProps) {
  const radius = 54;
  const stroke = 10;
  const circumference = 2 * Math.PI * radius;

  const clampedValue = Math.min(Math.max(value, min), max);
  const percent = (clampedValue - min) / (max - min);
  const dashOffset = circumference * (1 - percent);

  const color = useMemo(() => {
    const sorted = [...thresholds].sort((a, b) => a.value - b.value);
    let matched = sorted[0]?.color ?? "#22c55e";
    for (const t of sorted) {
      if (value >= t.value) matched = t.color;
    }
    return matched;
  }, [value, thresholds]);

  return (
    <div className="flex flex-col items-center gap-1 rounded-2xl bg-white p-4 shadow dark:bg-zinc-900">
      <svg
        width="128"
        height="128"
        viewBox="0 0 128 128"
        className="drop-shadow-sm"
      >
        {/* background track */}
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke="currentColor"
          className="text-zinc-200 dark:text-zinc-700"
          strokeWidth={stroke}
        />
        {/* progress arc */}
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          transform="rotate(-90 64 64)"
          className="transition-all duration-500"
        />
        {/* value text */}
        <text
          x="64"
          y="58"
          textAnchor="middle"
          className="fill-zinc-900 text-xl font-bold dark:fill-zinc-100"
          fontSize="22"
        >
          {typeof value === "number" ? value.toLocaleString() : value}
        </text>
        <text
          x="64"
          y="78"
          textAnchor="middle"
          className="fill-zinc-500 dark:fill-zinc-400"
          fontSize="13"
        >
          {unit}
        </text>
      </svg>
      <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
        {label}
      </span>
    </div>
  );
}
