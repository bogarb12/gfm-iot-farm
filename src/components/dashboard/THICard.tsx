"use client";

import type { THIData } from "@/types";
import { getTHIColor, getTHILabel } from "@/lib/thi-calculator";

interface THICardProps {
  data: THIData;
}

export default function THICard({ data }: THICardProps) {
  const color = getTHIColor(data.level);
  const label = getTHILabel(data.level);

  const bgMap: Record<string, string> = {
    normal: "bg-green-50 border-green-200 dark:bg-green-950/30 dark:border-green-800",
    warning: "bg-yellow-50 border-yellow-200 dark:bg-yellow-950/30 dark:border-yellow-800",
    danger: "bg-orange-50 border-orange-200 dark:bg-orange-950/30 dark:border-orange-800",
    critical: "bg-red-50 border-red-200 dark:bg-red-950/30 dark:border-red-800",
  };

  const textMap: Record<string, string> = {
    normal: "text-green-600 dark:text-green-400",
    warning: "text-yellow-600 dark:text-yellow-400",
    danger: "text-orange-600 dark:text-orange-400",
    critical: "text-red-600 dark:text-red-400",
  };

  const badgeBgMap: Record<string, string> = {
    normal: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
    warning: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300",
    danger: "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300",
    critical: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
  };

  return (
    <div
      className={`rounded-2xl border-2 p-6 transition-colors ${bgMap[data.level]}`}
    >
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
          ดัชนีความร้อนชื้น (THI)
        </h2>
        <span
          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${badgeBgMap[data.level]}`}
        >
          {label}
        </span>
      </div>

      <div className="flex items-baseline gap-2 mt-3">
        <span className={`text-5xl font-bold tracking-tight ${textMap[data.level]}`}>
          {data.value.toFixed(1)}
        </span>
        <span className="text-lg text-zinc-400 dark:text-zinc-500">THI</span>
      </div>

      <div className="mt-4 flex gap-6 text-sm text-zinc-500 dark:text-zinc-400">
        <div>
          <span className="block text-xs">อุณหภูมิ</span>
          <span className="font-medium text-zinc-700 dark:text-zinc-300">
            {data.temperature.toFixed(1)} °C
          </span>
        </div>
        <div>
          <span className="block text-xs">ความชื้น</span>
          <span className="font-medium text-zinc-700 dark:text-zinc-300">
            {data.humidity.toFixed(1)} %RH
          </span>
        </div>
      </div>

      {/* THI scale bar */}
      <div className="mt-4">
        <div className="flex h-2 w-full overflow-hidden rounded-full">
          <div className="flex-1 bg-green-400" />
          <div className="flex-1 bg-yellow-400" />
          <div className="flex-1 bg-orange-400" />
          <div className="flex-1 bg-red-400" />
        </div>
        <div className="mt-1 flex justify-between text-[10px] text-zinc-400">
          <span>&lt;74</span>
          <span>74</span>
          <span>79</span>
          <span>84+</span>
        </div>
      </div>
    </div>
  );
}
