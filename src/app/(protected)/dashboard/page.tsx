"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import {
  SmilePlus, ThermometerSun, Flame, ShieldAlert,
  Thermometer, Droplets, Egg, Zap, ClipboardPlus, BarChart3,
  ChevronRight, Wifi, WifiOff,
} from "lucide-react";
import type { THILevel } from "@/types";
import { getTHILevel } from "@/lib/thi-calculator";

// ─── Types ──────────────────────────────────────────
interface NodeInfo {
  id: number;
  name: string;
  online: boolean;
  temp: number;
  rh: number;
  thi: number;
  thiLevel: THILevel;
  power: number;
  lux: number;
  eggs: number;
  birds: number;
  rate: number;
  hasProduction: boolean;
}

interface StatusStyle {
  Icon: React.ComponentType<{ size?: number; className?: string; strokeWidth?: number }>;
  title: string;
  action: string;
  border: string;
  bg: string;
  text: string;
  iconBg: string;
  pulse: boolean;
}

function getNodeStatus(level: THILevel): StatusStyle {
  switch (level) {
    case "normal": return {
      Icon: SmilePlus, title: "สภาพดี", action: "ไม่ต้องดำเนินการ",
      border: "border-emerald-300 dark:border-emerald-700",
      bg: "bg-emerald-50 dark:bg-emerald-950/30",
      text: "text-emerald-700 dark:text-emerald-400",
      iconBg: "bg-emerald-100 dark:bg-emerald-900/50",
      pulse: false,
    };
    case "warning": return {
      Icon: ThermometerSun, title: "เริ่มร้อน", action: "ตรวจสอบพัดลมและน้ำ",
      border: "border-yellow-300 dark:border-yellow-700",
      bg: "bg-yellow-50 dark:bg-yellow-950/30",
      text: "text-yellow-700 dark:text-yellow-400",
      iconBg: "bg-yellow-100 dark:bg-yellow-900/50",
      pulse: false,
    };
    case "danger": return {
      Icon: Flame, title: "ร้อนมาก!", action: "เปิดพัดลมเต็มกำลัง + เพิ่มน้ำ",
      border: "border-orange-400 dark:border-orange-600",
      bg: "bg-orange-50 dark:bg-orange-950/30",
      text: "text-orange-700 dark:text-orange-400",
      iconBg: "bg-orange-100 dark:bg-orange-900/50",
      pulse: false,
    };
    case "critical": return {
      Icon: ShieldAlert, title: "อันตราย!", action: "ระบายอากาศ + พ่นน้ำ ด่วน!",
      border: "border-red-400 dark:border-red-600",
      bg: "bg-red-50 dark:bg-red-950/30",
      text: "text-red-700 dark:text-red-400",
      iconBg: "bg-red-100 dark:bg-red-900/50",
      pulse: true,
    };
  }
}

// ─── Helpers ────────────────────────────────────────
async function safeFetch<T>(url: string): Promise<T | null> {
  try { const r = await fetch(url); return r.ok ? r.json() : null; } catch { return null; }
}

// ─── Page ───────────────────────────────────────────
export default function FarmerDashboard() {
  const [loading, setLoading] = useState(true);
  const [nodes, setNodes] = useState<NodeInfo[]>([]);
  const [alerts, setAlerts] = useState<{ id: number; nodeId: number; nodeName: string; metricType: string; actualValue: number; severity: string }[]>([]);
  const [totalEggs, setTotalEggs] = useState(0);
  const [costToday, setCostToday] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const [nodesRaw, thiRaw, prodRaw, costRaw, alertsRaw] = await Promise.all([
        safeFetch<any[]>("/gfm-iot/api/nodes"),
        safeFetch<{ nodes: any[] }>("/gfm-iot/api/thi"),
        safeFetch<any[]>("/gfm-iot/api/production?days=1"),
        safeFetch<{ current: { costBaht: number } }>("/gfm-iot/api/cost?period=today"),
        safeFetch<any[]>("/gfm-iot/api/alerts?limit=10&unread=true"),
      ]);
      if (cancelled) return;

      const today = new Date().toISOString().slice(0, 10);
      const nodeList: NodeInfo[] = (nodesRaw || []).map((n: any) => {
        const thiNode = (thiRaw?.nodes || []).find((t: any) => t.nodeId === n.id);
        const thi = thiNode?.thi || 0;
        const prod = (prodRaw || []).find((p: any) => p.nodeId === n.id && p.recordDate?.startsWith(today));
        return {
          id: n.id,
          name: n.nodeName || `Node-${n.id}`,
          online: !!n.isOnline,
          temp: n.currentTemp || 0,
          rh: n.currentHumidity || 0,
          thi,
          thiLevel: getTHILevel(thi),
          power: n.currentPower || 0,
          lux: n.currentLux || 0,
          eggs: prod?.eggsCollected || 0,
          birds: prod?.totalBirds || n.nodeProfile?.capacityBirds || 0,
          rate: prod?.productionRate || 0,
          hasProduction: !!prod,
        };
      });

      // Sort: critical first, then danger, warning, normal
      const order: Record<string, number> = { critical: 0, danger: 1, warning: 2, normal: 3 };
      nodeList.sort((a, b) => (order[a.thiLevel] ?? 9) - (order[b.thiLevel] ?? 9));

      setNodes(nodeList);
      setAlerts((alertsRaw || []).map((a: any) => ({ id: a.id, nodeId: a.nodeId, nodeName: a.nodeName, metricType: a.metricType, actualValue: a.actualValue, severity: a.severity })));
      setTotalEggs(nodeList.reduce((s, n) => s + n.eggs, 0));
      setCostToday(costRaw?.current?.costBaht || 0);
      setLoading(false);
    }
    load();
    return () => { cancelled = true; };
  }, []);

  // Worst status for banner
  const worstNode = nodes.find(n => n.thiLevel === "critical" || n.thiLevel === "danger");
  const allNormal = nodes.length > 0 && nodes.every(n => n.thiLevel === "normal");
  const productionDone = nodes.filter(n => n.hasProduction).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-600" />
          <p className="text-sm text-[var(--muted)]">กำลังโหลด...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 max-w-lg mx-auto">

      {/* ━━━ Alert Banner ━━━ */}
      {worstNode ? (
        <Link href={`/nodes/${worstNode.id}`} className={`block rounded-2xl p-4 ${worstNode.thiLevel === "critical" ? "bg-red-500" : "bg-orange-500"} active:opacity-90`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              {worstNode.thiLevel === "critical"
                ? <ShieldAlert size={22} className="text-white" strokeWidth={2} />
                : <Flame size={22} className="text-white" strokeWidth={2} />
              }
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-white">{worstNode.name} — {getNodeStatus(worstNode.thiLevel).title}</p>
              <p className="text-xs text-white/80">{getNodeStatus(worstNode.thiLevel).action}</p>
            </div>
            <ChevronRight size={20} className="text-white/60 shrink-0" />
          </div>
        </Link>
      ) : allNormal ? (
        <div className="rounded-2xl bg-emerald-500 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <SmilePlus size={22} className="text-white" strokeWidth={2} />
            </div>
            <div>
              <p className="text-sm font-bold text-white">ทุกโรงเรือนสถานะปกติ</p>
              <p className="text-xs text-white/80">ไก่สบาย สภาพแวดล้อมเหมาะสม</p>
            </div>
          </div>
        </div>
      ) : null}

      {/* ━━━ Node Status Cards ━━━ */}
      {nodes.map((node) => {
        const s = getNodeStatus(node.thiLevel);
        return (
          <Link
            key={node.id}
            href={`/nodes/${node.id}`}
            className={`block rounded-2xl border-2 ${s.border} ${s.bg} p-4 active:opacity-90 transition ${s.pulse ? "animate-pulse" : ""}`}
          >
            {/* Row 1: Name + Status */}
            <div className="flex items-center gap-2.5 mb-3">
              <div className={`w-9 h-9 rounded-xl ${s.iconBg} flex items-center justify-center`}>
                <s.Icon size={20} className={s.text} strokeWidth={1.8} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-[var(--foreground)] truncate">{node.name}</p>
                <p className={`text-xs font-medium ${s.text}`}>{s.title} — {s.action}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {node.online
                  ? <Wifi size={14} className="text-emerald-500" />
                  : <WifiOff size={14} className="text-zinc-400" />
                }
                <ChevronRight size={16} className="text-[var(--muted)]" />
              </div>
            </div>

            {/* Row 2: Big metrics */}
            <div className="grid grid-cols-3 gap-2">
              <MetricCell icon={<Thermometer size={14} className="text-orange-500" />} value={node.temp > 0 ? `${node.temp.toFixed(1)}°` : "—"} label="อุณหภูมิ" warn={node.temp > 27} />
              <MetricCell icon={<Droplets size={14} className="text-blue-500" />} value={node.rh > 0 ? `${node.rh.toFixed(0)}%` : "—"} label="ความชื้น" warn={node.rh < 60 || node.rh > 70} />
              <MetricCell icon={<Egg size={14} className="text-emerald-500" />} value={node.hasProduction ? `${node.rate.toFixed(0)}%` : "—"} label={node.hasProduction ? `${node.eggs} ฟอง` : "ยังไม่กรอก"} warn={false} />
            </div>
          </Link>
        );
      })}

      {/* ━━━ Quick Actions ━━━ */}
      <div className="grid grid-cols-2 gap-3">
        <Link
          href="/production"
          className="flex items-center gap-3 rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4 active:opacity-90"
        >
          <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center relative">
            <ClipboardPlus size={22} className="text-white" />
            {productionDone < nodes.length && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-[10px] font-bold text-white">
                {nodes.length - productionDone}
              </span>
            )}
          </div>
          <div>
            <p className="text-sm font-semibold text-[var(--foreground)]">บันทึกผลผลิต</p>
            <p className="text-[10px] text-[var(--muted)]">
              {productionDone < nodes.length ? `เหลือ ${nodes.length - productionDone} โรงเรือน` : "กรอกครบแล้ว"}
            </p>
          </div>
        </Link>
        <Link
          href="/history"
          className="flex items-center gap-3 rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4 active:opacity-90"
        >
          <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center">
            <BarChart3 size={22} className="text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[var(--foreground)]">ดูประวัติ</p>
            <p className="text-[10px] text-[var(--muted)]">วิเคราะห์ข้อมูล</p>
          </div>
        </Link>
      </div>

      {/* ━━━ Daily Summary ━━━ */}
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4">
        <p className="text-xs text-[var(--muted)] mb-2">สรุปวันนี้</p>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div>
            <p className="text-xl font-bold text-[var(--foreground)]">{totalEggs > 0 ? totalEggs.toLocaleString() : "—"}</p>
            <p className="text-[10px] text-[var(--muted)]">ไข่ทั้งหมด (ฟอง)</p>
          </div>
          <div>
            <p className="text-xl font-bold text-[var(--foreground)]">{costToday > 0 ? `฿${costToday.toFixed(0)}` : "—"}</p>
            <p className="text-[10px] text-[var(--muted)]">ค่าไฟวันนี้</p>
          </div>
          <div>
            <p className="text-xl font-bold text-[var(--foreground)]">{nodes.filter(n => n.online).length}/{nodes.length}</p>
            <p className="text-[10px] text-[var(--muted)]">โรงเรือนออนไลน์</p>
          </div>
        </div>
      </div>

      {/* ━━━ Recent Alerts ━━━ */}
      {alerts.length > 0 && (
        <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-semibold text-[var(--foreground)]">แจ้งเตือนล่าสุด</p>
            <Link href="/alerts" className="text-[10px] text-emerald-600 dark:text-emerald-400">ดูทั้งหมด</Link>
          </div>
          <div className="space-y-2">
            {alerts.slice(0, 3).map((a) => (
              <div key={a.id} className="flex items-center gap-2">
                <span className={`shrink-0 w-2 h-2 rounded-full ${a.severity === "critical" ? "bg-red-500" : "bg-yellow-500"}`} />
                <p className="text-xs text-[var(--foreground)] flex-1 truncate">{a.nodeName} — {a.metricType} {a.actualValue}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Sub-components ─────────────────────────────────
function MetricCell({ icon, value, label, warn }: { icon: React.ReactNode; value: string; label: string; warn: boolean }) {
  return (
    <div className={`rounded-xl p-2.5 text-center ${warn ? "bg-orange-100/50 dark:bg-orange-900/20" : "bg-white/60 dark:bg-zinc-800/40"}`}>
      <div className="flex items-center justify-center gap-1 mb-0.5">{icon}</div>
      <p className={`text-lg font-bold ${warn ? "text-orange-600 dark:text-orange-400" : "text-[var(--foreground)]"}`}>{value}</p>
      <p className="text-[9px] text-[var(--muted)]">{label}</p>
    </div>
  );
}
