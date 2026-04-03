import type { ReactNode } from "react";

interface SummaryCardProps {
  label: string;
  value: number | string;
  unit: string;
  icon: ReactNode;
  color?: string;
  changePercent?: number;
}

export default function SummaryCard({
  label,
  value,
  unit,
  icon,
  color = "text-zinc-700 dark:text-zinc-200",
  changePercent,
}: SummaryCardProps) {
  const formatted =
    typeof value === "number" ? value.toLocaleString("th-TH", { maximumFractionDigits: 1 }) : value;

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
          {label}
        </span>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
          {icon}
        </span>
      </div>

      <div className="mt-3 flex items-baseline gap-1.5">
        <span className={`text-3xl font-bold tracking-tight ${color}`}>
          {formatted}
        </span>
        <span className="text-sm text-zinc-400 dark:text-zinc-500">{unit}</span>
      </div>

      {changePercent !== undefined && (
        <div className="mt-2 text-xs">
          {changePercent >= 0 ? (
            <span className="text-green-600 dark:text-green-400">
              +{changePercent.toFixed(1)}% จากเมื่อวาน
            </span>
          ) : (
            <span className="text-red-600 dark:text-red-400">
              {changePercent.toFixed(1)}% จากเมื่อวาน
            </span>
          )}
        </div>
      )}
    </div>
  );
}
