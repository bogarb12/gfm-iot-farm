"use client";

import Link from "next/link";
import type { NodeStatus } from "@/types";

interface NodeGridProps {
  nodes: NodeStatus[];
}

export default function NodeGrid({ nodes }: NodeGridProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {nodes.map((node) => (
        <Link
          key={node.id}
          href={`/nodes/${node.id}`}
          className="group rounded-2xl border border-zinc-200 bg-white p-5 transition-all hover:border-zinc-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
        >
          {/* Header */}
          <div className="flex items-center gap-2 mb-4">
            <span
              className={`inline-block h-2.5 w-2.5 rounded-full ${
                node.isOnline
                  ? "bg-green-500 shadow-[0_0_6px_rgba(34,197,94,0.4)]"
                  : "bg-zinc-300 dark:bg-zinc-600"
              }`}
            />
            <span className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 truncate">
              {node.nodeName}
            </span>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <MetricItem
              label="THI"
              value={node.currentTHI?.toFixed(1) ?? "—"}
            />
            <MetricItem
              label="กำลังไฟ"
              value={node.currentPower != null ? `${node.currentPower.toFixed(0)} W` : "—"}
            />
            <MetricItem
              label="อุณหภูมิ"
              value={node.currentTemp != null ? `${node.currentTemp.toFixed(1)}°C` : "—"}
            />
            <MetricItem
              label="ความชื้น"
              value={node.currentHumidity != null ? `${node.currentHumidity.toFixed(0)}%` : "—"}
            />
          </div>

          {/* Last seen */}
          <div className="mt-3 text-[10px] text-zinc-400 dark:text-zinc-500">
            {node.isOnline
              ? "ออนไลน์"
              : node.lastSeenAt
                ? `ออฟไลน์ตั้งแต่ ${new Date(node.lastSeenAt).toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })}`
                : "ไม่มีข้อมูล"}
          </div>
        </Link>
      ))}
    </div>
  );
}

function MetricItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="block text-zinc-400 dark:text-zinc-500">{label}</span>
      <span className="font-semibold text-zinc-700 dark:text-zinc-300">
        {value}
      </span>
    </div>
  );
}
