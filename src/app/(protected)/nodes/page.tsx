"use client";

import Link from "next/link";
import { useState } from "react";
import { useFarmView } from "@/contexts/FarmViewContext";
import {
  Building2,
  Thermometer,
  Droplets,
  Lightbulb,
  Zap,
  Egg,
  Wifi,
  WifiOff,
  ChevronRight,
  Clock,
  Wind,
  Sun,
  MapPin,
  Search,
  LayoutGrid,
  List,
} from "lucide-react";

// ─── Mockup Data ───────────────────────────────────
interface MockNode {
  id: number;
  name: string;
  location: string;
  isOnline: boolean;
  lastSeenAt: string;
  temp: number;
  humidity: number;
  thi: number;
  power: number;
  lux: number;
  eggs: number;
  rate: number;
  birds: number;
  breed: string;
  ageWeeks: number;
  areaM2: number;
  ventilation: string;
  lightProgram: string;
  kwhToday: number;
  costToday: number;
  uptimePercent: number;
}

const MOCK_NODES: MockNode[] = [
  {
    id: 1, name: "โรงเรือน A1", location: "ฝั่งเหนือ แปลง 1",
    isOnline: true, lastSeenAt: new Date().toISOString(),
    temp: 26.3, humidity: 65, thi: 75.2, power: 420, lux: 18,
    eggs: 2850, rate: 92.5, birds: 3200, breed: "Hy-Line Brown",
    ageWeeks: 34, areaM2: 480, ventilation: "Tunnel", lightProgram: "16L:8D",
    kwhToday: 12.4, costToday: 52, uptimePercent: 99.1,
  },
  {
    id: 2, name: "โรงเรือน A2", location: "ฝั่งเหนือ แปลง 2",
    isOnline: true, lastSeenAt: new Date().toISOString(),
    temp: 28.1, humidity: 72, thi: 79.8, power: 580, lux: 16,
    eggs: 2640, rate: 88.0, birds: 3000, breed: "Hy-Line Brown",
    ageWeeks: 42, areaM2: 480, ventilation: "Tunnel", lightProgram: "16L:8D",
    kwhToday: 16.8, costToday: 71, uptimePercent: 97.5,
  },
  {
    id: 3, name: "โรงเรือน B1", location: "ฝั่งใต้ แปลง 1",
    isOnline: true, lastSeenAt: new Date().toISOString(),
    temp: 31.5, humidity: 68, thi: 83.4, power: 890, lux: 19,
    eggs: 2200, rate: 78.6, birds: 2800, breed: "ISA Brown",
    ageWeeks: 52, areaM2: 420, ventilation: "Cross", lightProgram: "16L:8D",
    kwhToday: 22.1, costToday: 93, uptimePercent: 98.3,
  },
  {
    id: 4, name: "โรงเรือน B2", location: "ฝั่งใต้ แปลง 2",
    isOnline: false, lastSeenAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    temp: 0, humidity: 0, thi: 0, power: 0, lux: 0,
    eggs: 0, rate: 0, birds: 3100, breed: "ISA Brown",
    ageWeeks: 28, areaM2: 420, ventilation: "Cross", lightProgram: "16L:8D",
    kwhToday: 0, costToday: 0, uptimePercent: 45.2,
  },
  {
    id: 5, name: "โรงเรือน C1", location: "ฝั่งตะวันออก",
    isOnline: true, lastSeenAt: new Date().toISOString(),
    temp: 25.8, humidity: 62, thi: 73.9, power: 350, lux: 17,
    eggs: 2920, rate: 94.2, birds: 3100, breed: "Lohmann Brown",
    ageWeeks: 30, areaM2: 500, ventilation: "Tunnel", lightProgram: "17L:7D",
    kwhToday: 10.2, costToday: 43, uptimePercent: 99.8,
  },
];

function getTHIInfo(thi: number) {
  if (thi <= 0) return { level: "ไม่มีข้อมูล", color: "text-zinc-400", bg: "bg-zinc-100 dark:bg-zinc-800", border: "border-zinc-200 dark:border-zinc-700", dot: "bg-zinc-400" };
  if (thi < 74) return { level: "ปกติ", color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-50 dark:bg-emerald-950/30", border: "border-emerald-200 dark:border-emerald-800", dot: "bg-emerald-500" };
  if (thi < 79) return { level: "ระวัง", color: "text-yellow-600 dark:text-yellow-400", bg: "bg-yellow-50 dark:bg-yellow-950/30", border: "border-yellow-200 dark:border-yellow-800", dot: "bg-yellow-500" };
  if (thi < 84) return { level: "อันตราย", color: "text-orange-600 dark:text-orange-400", bg: "bg-orange-50 dark:bg-orange-950/30", border: "border-orange-200 dark:border-orange-800", dot: "bg-orange-500" };
  return { level: "วิกฤต", color: "text-red-600 dark:text-red-400", bg: "bg-red-50 dark:bg-red-950/30", border: "border-red-200 dark:border-red-800", dot: "bg-red-500" };
}

export default function NodesPage() {
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"grid" | "list">("grid");
  const { viewingAs, visibleNodeIds, isImpersonating } = useFarmView();

  // Filter by farm owner's nodes first, then by search
  const ownerNodes = visibleNodeIds
    ? MOCK_NODES.filter((n) => visibleNodeIds.includes(n.id))
    : MOCK_NODES;

  const filtered = ownerNodes.filter(
    (n) =>
      n.name.toLowerCase().includes(search.toLowerCase()) ||
      n.location.toLowerCase().includes(search.toLowerCase())
  );

  const onlineCount = ownerNodes.filter((n) => n.isOnline).length;

  return (
    <div className={`space-y-4 pb-24 lg:pb-6 ${isImpersonating ? "pt-8" : ""}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-[var(--foreground)]">
            {isImpersonating ? `${viewingAs!.farmName}` : "รายละเอียด Node"}
          </h1>
          <p className="text-xs text-[var(--muted)]">
            {isImpersonating && (
              <span className="text-amber-600 dark:text-amber-400 font-medium mr-1">
                มุมมอง: {viewingAs!.name} ·
              </span>
            )}
            ทั้งหมด {ownerNodes.length} โรงเรือน · ออนไลน์ {onlineCount}
          </p>
        </div>
        <div className="flex gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-800">
          <button
            onClick={() => setView("grid")}
            className={`rounded-md p-1.5 transition ${view === "grid" ? "bg-white shadow dark:bg-zinc-700" : "text-zinc-400"}`}
          >
            <LayoutGrid size={16} />
          </button>
          <button
            onClick={() => setView("list")}
            className={`rounded-md p-1.5 transition ${view === "list" ? "bg-white shadow dark:bg-zinc-700" : "text-zinc-400"}`}
          >
            <List size={16} />
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
        />
        <input
          type="text"
          placeholder="ค้นหาโรงเรือน..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] py-2.5 pl-9 pr-4 text-sm text-[var(--foreground)] placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
        />
      </div>

      {/* Summary Bar */}
      <div className="grid grid-cols-4 gap-2">
        <SummaryPill
          label="ออนไลน์"
          value={`${onlineCount}/${ownerNodes.length}`}
          color="text-emerald-600 dark:text-emerald-400"
        />
        <SummaryPill
          label="ไข่วันนี้"
          value={ownerNodes.reduce((s, n) => s + n.eggs, 0).toLocaleString()}
          color="text-blue-600 dark:text-blue-400"
        />
        <SummaryPill
          label="พลังงาน"
          value={`${ownerNodes.reduce((s, n) => s + n.kwhToday, 0).toFixed(1)}`}
          unit="kWh"
          color="text-violet-600 dark:text-violet-400"
        />
        <SummaryPill
          label="ค่าไฟ"
          value={`฿${ownerNodes.reduce((s, n) => s + n.costToday, 0).toFixed(0)}`}
          color="text-orange-600 dark:text-orange-400"
        />
      </div>

      {/* Node Cards */}
      {view === "grid" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((node) => (
            <NodeCard key={node.id} node={node} />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((node) => (
            <NodeListItem key={node.id} node={node} />
          ))}
        </div>
      )}

      {filtered.length === 0 && (
        <div className="py-12 text-center text-sm text-[var(--muted)]">
          ไม่พบโรงเรือนที่ค้นหา
        </div>
      )}
    </div>
  );
}

// ─── Node Card (Grid View) ─────────────────────────
function NodeCard({ node }: { node: MockNode }) {
  const thi = getTHIInfo(node.thi);

  return (
    <Link
      href={`/nodes/${node.id}`}
      className={`block rounded-2xl border ${thi.border} bg-[var(--surface)] p-4 transition hover:shadow-md active:opacity-90`}
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-100 dark:bg-zinc-800">
          <Building2 size={20} className="text-zinc-500" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-[var(--foreground)] truncate">
              {node.name}
            </h3>
            {node.isOnline ? (
              <Wifi size={14} className="text-emerald-500 shrink-0" />
            ) : (
              <WifiOff size={14} className="text-zinc-400 shrink-0" />
            )}
          </div>
          <div className="flex items-center gap-1 text-[10px] text-[var(--muted)]">
            <MapPin size={10} />
            <span>{node.location}</span>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${thi.bg} ${thi.color}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${thi.dot}`} />
            THI {node.thi > 0 ? node.thi.toFixed(1) : "—"} · {thi.level}
          </span>
          <span
            className={`text-[10px] ${node.isOnline ? "text-emerald-500" : "text-zinc-400"}`}
          >
            {node.isOnline
              ? "ออนไลน์"
              : `ออฟไลน์ ${new Date(node.lastSeenAt).toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })}`}
          </span>
        </div>
      </div>

      {/* Sensor Readings */}
      <div className="grid grid-cols-4 gap-2 mb-3">
        <SensorCell
          icon={<Thermometer size={13} className="text-red-400" />}
          value={node.temp > 0 ? `${node.temp.toFixed(1)}°` : "—"}
          label="อุณหภูมิ"
          warn={node.temp > 27}
        />
        <SensorCell
          icon={<Droplets size={13} className="text-blue-400" />}
          value={node.humidity > 0 ? `${node.humidity}%` : "—"}
          label="ความชื้น"
          warn={node.humidity > 70 || (node.humidity > 0 && node.humidity < 60)}
        />
        <SensorCell
          icon={<Lightbulb size={13} className="text-amber-400" />}
          value={node.lux > 0 ? `${node.lux}` : "—"}
          label="Lux"
          warn={node.lux > 0 && (node.lux < 15 || node.lux > 20)}
        />
        <SensorCell
          icon={<Zap size={13} className="text-violet-400" />}
          value={node.power > 0 ? `${node.power}` : "—"}
          label="Watt"
          warn={node.power > 800}
        />
      </div>

      {/* Production */}
      <div className="flex items-center gap-3 rounded-xl bg-zinc-50 p-3 dark:bg-zinc-800/50 mb-3">
        <Egg size={16} className="text-emerald-500 shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-[var(--foreground)]">
              {node.eggs > 0 ? node.eggs.toLocaleString() : "—"}
            </span>
            <span className="text-[10px] text-[var(--muted)]">ฟอง</span>
            {node.rate > 0 && (
              <span
                className={`ml-auto text-xs font-semibold ${node.rate >= 90 ? "text-emerald-600 dark:text-emerald-400" : node.rate >= 80 ? "text-yellow-600 dark:text-yellow-400" : "text-red-600 dark:text-red-400"}`}
              >
                {node.rate.toFixed(1)}%
              </span>
            )}
          </div>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
            <div
              className={`h-full rounded-full transition-all ${node.rate >= 90 ? "bg-emerald-500" : node.rate >= 80 ? "bg-yellow-500" : "bg-red-500"}`}
              style={{ width: `${Math.min(node.rate, 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Farm Info */}
      <div className="grid grid-cols-3 gap-2 text-[10px]">
        <InfoPill icon={<Egg size={10} />} text={`${node.birds.toLocaleString()} ตัว`} />
        <InfoPill icon={<Clock size={10} />} text={`${node.ageWeeks} สัปดาห์`} />
        <InfoPill icon={<Wind size={10} />} text={node.ventilation} />
      </div>

      {/* Footer */}
      <div className="mt-3 flex items-center justify-between border-t border-[var(--border)] pt-3">
        <div className="flex gap-3 text-[10px] text-[var(--muted)]">
          <span>
            <Zap size={10} className="inline mr-0.5" />
            {node.kwhToday > 0 ? `${node.kwhToday} kWh` : "—"}
          </span>
          <span>฿{node.costToday > 0 ? node.costToday : "—"}</span>
          <span>Uptime {node.uptimePercent > 0 ? `${node.uptimePercent}%` : "—"}</span>
        </div>
        <ChevronRight size={14} className="text-[var(--muted)]" />
      </div>
    </Link>
  );
}

// ─── Node List Item (List View) ────────────────────
function NodeListItem({ node }: { node: MockNode }) {
  const thi = getTHIInfo(node.thi);

  return (
    <Link
      href={`/nodes/${node.id}`}
      className={`flex items-center gap-4 rounded-xl border ${thi.border} bg-[var(--surface)] p-4 transition hover:shadow-md active:opacity-90`}
    >
      {/* Status dot + Icon */}
      <div className="relative shrink-0">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-100 dark:bg-zinc-800">
          <Building2 size={22} className="text-zinc-500" />
        </div>
        <span
          className={`absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[var(--surface)] ${node.isOnline ? "bg-emerald-500" : "bg-zinc-400"}`}
        />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-bold text-[var(--foreground)] truncate">
            {node.name}
          </h3>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${thi.bg} ${thi.color}`}
          >
            {thi.level}
          </span>
        </div>
        <p className="text-[10px] text-[var(--muted)] mt-0.5">
          {node.location} · {node.breed} · {node.birds.toLocaleString()} ตัว
        </p>
        <div className="flex gap-3 mt-1.5 text-xs">
          <span className="text-zinc-600 dark:text-zinc-400">
            <Thermometer size={11} className="inline mr-0.5 text-red-400" />
            {node.temp > 0 ? `${node.temp.toFixed(1)}°C` : "—"}
          </span>
          <span className="text-zinc-600 dark:text-zinc-400">
            <Droplets size={11} className="inline mr-0.5 text-blue-400" />
            {node.humidity > 0 ? `${node.humidity}%` : "—"}
          </span>
          <span className="text-zinc-600 dark:text-zinc-400">
            <Zap size={11} className="inline mr-0.5 text-violet-400" />
            {node.power > 0 ? `${node.power} W` : "—"}
          </span>
          <span className="text-zinc-600 dark:text-zinc-400">
            <Egg size={11} className="inline mr-0.5 text-emerald-400" />
            {node.eggs > 0 ? `${node.eggs.toLocaleString()} ฟอง (${node.rate}%)` : "—"}
          </span>
        </div>
      </div>

      <ChevronRight size={16} className="text-[var(--muted)] shrink-0" />
    </Link>
  );
}

// ─── Sub-components ────────────────────────────────
function SensorCell({
  icon,
  value,
  label,
  warn,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
  warn: boolean;
}) {
  return (
    <div
      className={`rounded-lg p-2 text-center ${warn ? "bg-orange-50 dark:bg-orange-950/20" : "bg-zinc-50 dark:bg-zinc-800/50"}`}
    >
      <div className="flex items-center justify-center mb-0.5">{icon}</div>
      <p
        className={`text-sm font-bold ${warn ? "text-orange-600 dark:text-orange-400" : "text-[var(--foreground)]"}`}
      >
        {value}
      </p>
      <p className="text-[9px] text-[var(--muted)]">{label}</p>
    </div>
  );
}

function InfoPill({
  icon,
  text,
}: {
  icon: React.ReactNode;
  text: string;
}) {
  return (
    <div className="flex items-center justify-center gap-1 rounded-lg bg-zinc-50 px-2 py-1.5 dark:bg-zinc-800/50">
      <span className="text-[var(--muted)]">{icon}</span>
      <span className="text-[var(--muted)]">{text}</span>
    </div>
  );
}

function SummaryPill({
  label,
  value,
  unit,
  color,
}: {
  label: string;
  value: string;
  unit?: string;
  color: string;
}) {
  return (
    <div className="rounded-xl bg-[var(--surface)] border border-[var(--border)] p-2.5 text-center">
      <p className={`text-base font-bold ${color}`}>
        {value}
        {unit && <span className="text-[10px] font-normal text-[var(--muted)]"> {unit}</span>}
      </p>
      <p className="text-[9px] text-[var(--muted)]">{label}</p>
    </div>
  );
}
