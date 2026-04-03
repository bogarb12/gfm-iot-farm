"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { Egg, Zap, Thermometer, Droplets, ClipboardPlus, BarChart3, GitCompare, Bell } from "lucide-react";

const THIGauge = dynamic(() => import("@/components/dashboard/THIGauge"), { ssr: false });
const NodeCarousel = dynamic(() => import("@/components/dashboard/NodeCarousel"), { ssr: false });

// ─── Types ──────────────────────────────────────────
interface NodeData {
  id: number;
  name: string;
  online: boolean;
  temp: number;
  rh: number;
  thi: number;
  thiLevel: string;
  power: number;
  lux: number;
  eggs: number;
  birds: number;
  rate: number;
}

interface AlertData {
  id: number;
  nodeName: string;
  metricType: string;
  actualValue: number;
  severity: "critical" | "warning" | "info";
  createdAt: string;
}

interface DashboardData {
  nodes: NodeData[];
  avgTHI: number;
  avgTemp: number;
  avgRH: number;
  totalEggs: number;
  avgRate: number;
  totalKwh: number;
  costToday: number;
  alerts: AlertData[];
  onlineCount: number;
  totalNodes: number;
}

function getTHIInfo(thi: number) {
  if (thi < 74) return { level: "ปกติ", color: "text-emerald-600", bg: "bg-emerald-500", ring: "ring-emerald-500/20", bgCard: "from-emerald-50 to-emerald-100 dark:from-emerald-950/40 dark:to-emerald-900/20" };
  if (thi < 79) return { level: "ระวัง", color: "text-yellow-600", bg: "bg-yellow-500", ring: "ring-yellow-500/20", bgCard: "from-yellow-50 to-yellow-100 dark:from-yellow-950/40 dark:to-yellow-900/20" };
  if (thi < 84) return { level: "อันตราย", color: "text-orange-600", bg: "bg-orange-500", ring: "ring-orange-500/20", bgCard: "from-orange-50 to-orange-100 dark:from-orange-950/40 dark:to-orange-900/20" };
  return { level: "วิกฤต", color: "text-red-600", bg: "bg-red-500", ring: "ring-red-500/20", bgCard: "from-red-50 to-red-100 dark:from-red-950/40 dark:to-red-900/20" };
}


// ─── Helper: format relative time for alerts ────────
function formatRelativeTime(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "เมื่อสักครู่";
  if (diffMin < 60) return `${diffMin} นาทีที่แล้ว`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} ชม.`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay} วันที่แล้ว`;
}

// ─── Helper: safe JSON fetch ────────────────────────
async function safeFetch<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

// ─── Page ───────────────────────────────────────────
export default function Home() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<DashboardData>({
    nodes: [],
    avgTHI: 0,
    avgTemp: 0,
    avgRH: 0,
    totalEggs: 0,
    avgRate: 0,
    totalKwh: 0,
    costToday: 0,
    alerts: [],
    onlineCount: 0,
    totalNodes: 0,
  });
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      setLoading(true);
      setError(false);

      const [nodesRaw, thiRaw, productionRaw, costRaw, alertsRaw] = await Promise.all([
        safeFetch<any[]>("/gfm-iot/api/nodes"),
        safeFetch<{ average: { thi: number; level: string }; nodes: any[] }>("/gfm-iot/api/thi"),
        safeFetch<any[]>("/gfm-iot/api/production?days=7"),
        safeFetch<{ current: { kwh: number; costBaht: number }; changePercent: number; nodes: any[] }>("/gfm-iot/api/cost?period=today"),
        safeFetch<AlertData[]>("/gfm-iot/api/alerts?limit=5&unread=true"),
      ]);

      if (cancelled) return;

      // --- Nodes ---
      const nodes: NodeData[] = (nodesRaw ?? []).map((n: any) => ({
        id: n.id,
        name: n.nodeName ?? `Node ${n.id}`,
        online: !!n.isOnline,
        temp: n.currentTemp ?? 0,
        rh: n.currentHumidity ?? 0,
        thi: 0, // will be filled from THI data
        thiLevel: "normal",
        power: n.currentPower ?? 0,
        lux: n.currentLux ?? 0,
        eggs: 0,
        birds: n.nodeProfile?.capacityBirds ?? 0,
        rate: 0,
      }));

      // --- THI ---
      const avgTHI = thiRaw?.average?.thi ?? 0;
      if (thiRaw?.nodes) {
        for (const tn of thiRaw.nodes) {
          const node = nodes.find((n) => n.id === tn.nodeId || n.id === tn.id);
          if (node) {
            node.thi = tn.thi ?? 0;
            node.thiLevel = tn.level ?? "normal";
          }
        }
      }

      // --- Avg Temp / RH from online nodes ---
      const onlineNodes = nodes.filter((n) => n.online);
      const onlineCount = onlineNodes.length;
      const avgTemp = onlineNodes.length > 0
        ? +(onlineNodes.reduce((s, n) => s + n.temp, 0) / onlineNodes.length).toFixed(1)
        : 0;
      const avgRH = onlineNodes.length > 0
        ? +(onlineNodes.reduce((s, n) => s + n.rh, 0) / onlineNodes.length).toFixed(0)
        : 0;

      // --- Production (today's records) ---
      const today = new Date().toISOString().slice(0, 10);
      const todayProduction = (productionRaw ?? []).filter((p: any) => {
        const rd = p.recordDate ? p.recordDate.slice(0, 10) : "";
        return rd === today;
      });
      for (const p of todayProduction) {
        const node = nodes.find((n) => n.id === p.nodeId);
        if (node) {
          node.eggs = p.eggsCollected ?? 0;
          node.birds = p.totalBirds ?? node.birds;
          node.rate = p.productionRate ?? 0;
        }
      }
      const totalEggs = nodes.reduce((s, n) => s + n.eggs, 0);
      const totalBirds = nodes.reduce((s, n) => s + n.birds, 0);
      const avgRate = totalBirds > 0 ? +((totalEggs / totalBirds) * 100).toFixed(1) : 0;

      // --- Cost ---
      const totalKwh = costRaw?.current?.kwh ?? 0;
      const costToday = costRaw?.current?.costBaht ?? 0;

      // --- Alerts ---
      const alerts: AlertData[] = (alertsRaw ?? []).map((a: any) => ({
        id: a.id,
        nodeName: a.nodeName ?? "",
        metricType: a.metricType ?? "",
        actualValue: a.actualValue ?? 0,
        severity: (a.severity === "critical" || a.severity === "warning" || a.severity === "info") ? a.severity : "info",
        createdAt: a.createdAt ?? "",
      }));

      // Check if ALL apis failed
      const allFailed = !nodesRaw && !thiRaw && !productionRaw && !costRaw && !alertsRaw;

      setData({
        nodes,
        avgTHI,
        avgTemp,
        avgRH,
        totalEggs,
        avgRate,
        totalKwh,
        costToday,
        alerts,
        onlineCount,
        totalNodes: nodes.length,
      });
      setError(allFailed);
      setLoading(false);
    }

    loadDashboard();
    return () => { cancelled = true; };
  }, []);

  const thiInfo = getTHIInfo(data.avgTHI);

  // ─── Loading State ──────────────────────────────────
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-600" />
          <p className="text-sm text-zinc-500 dark:text-zinc-400">กำลังโหลดข้อมูลฟาร์ม...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-24 lg:pb-6">
      {/* ━━━ Hero: THI Gauge ━━━ */}
      <div className={`rounded-2xl bg-gradient-to-br ${thiInfo.bgCard} p-5`}>
        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider text-center">
          สถานะฟาร์มวันนี้
        </p>
        <div className="flex justify-center mt-2">
          <THIGauge
            value={data.avgTHI || 0}
            size={180}
            temperature={data.avgTemp || undefined}
            humidity={data.avgRH || undefined}
          />
        </div>
      </div>

      {/* ━━━ Quick Stats (2x2 grid mobile) ━━━ */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <QuickStat
          icon={<Egg size={16} />}
          label="อัตราไข่วันนี้"
          value={data.avgRate ? `${data.avgRate}%` : "—"}
          sub={data.totalEggs ? `${data.totalEggs.toLocaleString()} ฟอง` : "— ฟอง"}
          accent="text-emerald-600 dark:text-emerald-400"
        />
        <QuickStat
          icon={<Zap size={16} />}
          label="พลังงาน"
          value={data.totalKwh ? `${data.totalKwh} kWh` : "—"}
          sub={data.costToday ? `~฿${data.costToday}` : "—"}
          accent="text-amber-600 dark:text-amber-400"
        />
        <QuickStat
          icon={<Thermometer size={16} />}
          label="อุณหภูมิ"
          value={data.avgTemp ? `${data.avgTemp}°C` : "—"}
          sub="เหมาะสม 24-27°C"
          accent={data.avgTemp > 27 ? "text-orange-600 dark:text-orange-400" : "text-emerald-600 dark:text-emerald-400"}
        />
        <QuickStat
          icon={<Droplets size={16} />}
          label="ความชื้น"
          value={data.avgRH ? `${data.avgRH}%` : "—"}
          sub="เหมาะสม 60-70%"
          accent={data.avgRH >= 60 && data.avgRH <= 70 ? "text-emerald-600 dark:text-emerald-400" : "text-yellow-600 dark:text-yellow-400"}
        />
      </div>

      {/* ━━━ Node Carousel (swipeable) ━━━ */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
            โรงเรือน
            <span className="ml-2 text-xs font-normal text-zinc-400">
              {data.onlineCount}/{data.totalNodes} ออนไลน์
            </span>
          </h2>
        </div>
        <NodeCarousel nodes={data.nodes} />
      </div>

      {/* ━━━ Quick Actions (mobile bottom cards) ━━━ */}
      <div>
        <h2 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-3">
          เมนูลัด
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <ActionCard href="/production" icon={<ClipboardPlus size={24} />} label="บันทึกผลผลิต" desc="กรอกข้อมูลรายวัน" color="bg-emerald-600" />
          <ActionCard href="/history" icon={<BarChart3 size={24} />} label="วิเคราะห์ข้อมูล" desc="ประวัติ & กราฟ" color="bg-blue-600" />
          <ActionCard href="/correlation" icon={<GitCompare size={24} />} label="ความสัมพันธ์" desc="THI vs ผลผลิต" color="bg-purple-600" />
          <ActionCard href="/alerts" icon={<Bell size={24} />} label="แจ้งเตือน" desc="ตั้งค่า & ประวัติ" color="bg-orange-600" />
        </div>
      </div>

      {/* ━━━ Alerts Preview ━━━ */}
      <div className="rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
            การแจ้งเตือนล่าสุด
          </h2>
          <Link href="/alerts" className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline">
            ดูทั้งหมด
          </Link>
        </div>
        <div className="space-y-2">
          {data.alerts.length > 0 ? (
            data.alerts.map((alert) => (
              <AlertRow
                key={alert.id}
                severity={alert.severity}
                text={`${alert.nodeName} — ${alert.metricType} ${alert.actualValue}`}
                time={formatRelativeTime(alert.createdAt)}
              />
            ))
          ) : (
            <p className="text-xs text-zinc-400">ไม่มีการแจ้งเตือน</p>
          )}
        </div>
      </div>

      {/* ━━━ Research Info (for researchers) ━━━ */}
      <div className="rounded-xl border border-blue-200 bg-blue-50/50 dark:border-blue-800/50 dark:bg-blue-950/20 p-4">
        <h2 className="text-sm font-semibold text-blue-700 dark:text-blue-300 mb-2">
          สำหรับนักวิจัย
        </h2>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <p className="text-blue-500">ช่วงเก็บข้อมูล</p>
            <p className="font-medium text-blue-700 dark:text-blue-300">Pilot — 1-14 เม.ย. 69</p>
          </div>
          <div>
            <p className="text-blue-500">Nodes ออนไลน์</p>
            <p className="font-medium text-blue-700 dark:text-blue-300">{data.onlineCount}/{data.totalNodes} ({data.totalNodes > 0 ? ((data.onlineCount/data.totalNodes)*100).toFixed(0) : 0}%)</p>
          </div>
          <div>
            <p className="text-blue-500">ผลผลิตกรอกแล้ว</p>
            <p className="font-medium text-blue-700 dark:text-blue-300">3/3 วัน (100%)</p>
          </div>
          <div>
            <p className="text-blue-500">Data quality</p>
            <p className="font-medium text-blue-700 dark:text-blue-300">96.2% uptime</p>
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          <Link href="/data-quality" className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white active:bg-blue-700">
            คุณภาพข้อมูล
          </Link>
          <Link href="/correlation" className="rounded-lg border border-blue-300 dark:border-blue-700 px-3 py-1.5 text-xs font-medium text-blue-700 dark:text-blue-300 active:bg-blue-100 dark:active:bg-blue-900">
            วิเคราะห์สหสัมพันธ์
          </Link>
        </div>
      </div>
    </div>
  );
}

// ─── Sub-components ─────────────────────────────────

function QuickStat({ icon, label, value, sub, accent }: {
  icon: React.ReactNode; label: string; value: string; sub: string; accent: string;
}) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-center gap-2 mb-1.5">
        <span className="text-zinc-400 dark:text-zinc-500">{icon}</span>
        <span className="text-[11px] text-zinc-400 dark:text-zinc-500">{label}</span>
      </div>
      <p className={`text-xl font-bold tracking-tight ${accent}`}>{value}</p>
      <p className="text-[10px] text-zinc-400 mt-0.5">{sub}</p>
    </div>
  );
}

function ActionCard({ href, icon, label, desc, color }: {
  href: string; icon: React.ReactNode; label: string; desc: string; color: string;
}) {
  return (
    <Link href={href} className="group flex flex-col items-center rounded-xl border border-zinc-200 bg-white p-4 text-center active:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:active:bg-zinc-800">
      <div className={`${color} w-10 h-10 rounded-xl flex items-center justify-center text-white mb-2`}>
        {icon}
      </div>
      <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">{label}</p>
      <p className="text-[10px] text-zinc-400 mt-0.5">{desc}</p>
    </Link>
  );
}

function AlertRow({ severity, text, time }: {
  severity: "critical" | "warning" | "info"; text: string; time: string;
}) {
  const dot = severity === "critical" ? "bg-red-500" : severity === "warning" ? "bg-yellow-500" : "bg-zinc-400";
  return (
    <div className="flex items-start gap-2.5">
      <span className={`shrink-0 mt-1.5 h-2 w-2 rounded-full ${dot}`} />
      <div className="flex-1 min-w-0">
        <p className="text-xs text-zinc-700 dark:text-zinc-300">{text}</p>
        <p className="text-[10px] text-zinc-400">{time}</p>
      </div>
    </div>
  );
}

