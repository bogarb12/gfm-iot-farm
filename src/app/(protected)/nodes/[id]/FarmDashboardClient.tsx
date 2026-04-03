"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import { Thermometer, Droplets, Lightbulb, Zap, Coins, ClipboardPlus, BarChart3, ChevronLeft } from "lucide-react";

// ─── Types ──────────────────────────────────────────
interface HourlyData { h: string; temp: number; rh: number; thi: number; power: number; lux: number; }
interface WeeklyData { day: string; rate: number; eggs: number; kwh: number; thi: number; }
interface NodeInfo {
  nodeName: string; isOnline: boolean; location: string;
  birds: number; breed: string; ageWeeks: number; areaM2: number;
  ventilation: string; lightProgram: string;
}

export default function FarmDashboardClient({ nodeId }: { nodeId: number }) {
  const [timeRange, setTimeRange] = useState<"today" | "week">("today");
  const [loading, setLoading] = useState(true);
  const [node, setNode] = useState<NodeInfo>({ nodeName: "—", isOnline: false, location: "", birds: 0, breed: "", ageWeeks: 0, areaM2: 0, ventilation: "", lightProgram: "" });
  const [hourly, setHourly] = useState<HourlyData[]>([]);
  const [weekly, setWeekly] = useState<WeeklyData[]>([]);
  const [currentTHI, setCurrentTHI] = useState<number>(0);
  const [eggsToday, setEggsToday] = useState(0);
  const [rateToday, setRateToday] = useState(0);
  const [kwhToday, setKwhToday] = useState(0);
  const [costToday, setCostToday] = useState(0);
  const [currentPower, setCurrentPower] = useState(0);

  useEffect(() => {
    async function fetchData() {
      try {
        const [nodesRes, envRes, energyRes, lightRes, thiRes, prodRes, costRes] = await Promise.all([
          fetch(`/gfm-iot/api/nodes`).then(r => r.json()),
          fetch(`/gfm-iot/api/readings?node_id=${nodeId}&type=environment&hours=24&limit=500`).then(r => r.json()),
          fetch(`/gfm-iot/api/readings?node_id=${nodeId}&type=energy&hours=24&limit=500`).then(r => r.json()),
          fetch(`/gfm-iot/api/readings?node_id=${nodeId}&type=light&hours=24&limit=500`).then(r => r.json()),
          fetch(`/gfm-iot/api/thi?node_id=${nodeId}`).then(r => r.json()),
          fetch(`/gfm-iot/api/production?node_id=${nodeId}&days=7`).then(r => r.json()),
          fetch(`/gfm-iot/api/cost?node_id=${nodeId}&period=today`).then(r => r.json()),
        ]);

        // Node info
        const n = (nodesRes || []).find((nd: { id: number }) => nd.id === nodeId);
        if (n) {
          const p = n.nodeProfile || {};
          setNode({
            nodeName: n.nodeName || `Node-${nodeId}`,
            isOnline: n.isOnline,
            location: n.location || "",
            birds: p.capacityBirds || 0,
            breed: p.birdBreed || "",
            ageWeeks: p.birdAgeWeeks || 0,
            areaM2: Number(p.floorAreaM2) || 0,
            ventilation: p.ventilationType || "",
            lightProgram: p.lightProgram || "16L:8D",
          });
        }

        // Aggregate environment readings into hourly
        const envByHour = new Map<string, { temps: number[]; rhs: number[] }>();
        for (const r of (envRes || [])) {
          const h = new Date(r.recordedAt).getHours().toString().padStart(2, "0") + ":00";
          if (!envByHour.has(h)) envByHour.set(h, { temps: [], rhs: [] });
          envByHour.get(h)!.temps.push(r.temperature);
          envByHour.get(h)!.rhs.push(r.humidity);
        }

        // Aggregate energy readings into hourly
        const powerByHour = new Map<string, number[]>();
        for (const r of (energyRes || [])) {
          const h = new Date(r.recordedAt).getHours().toString().padStart(2, "0") + ":00";
          if (!powerByHour.has(h)) powerByHour.set(h, []);
          powerByHour.get(h)!.push(r.powerWatts);
        }

        // Aggregate light readings into hourly
        const luxByHour = new Map<string, number[]>();
        for (const r of (lightRes || [])) {
          const h = new Date(r.recordedAt).getHours().toString().padStart(2, "0") + ":00";
          if (!luxByHour.has(h)) luxByHour.set(h, []);
          luxByHour.get(h)!.push(r.lux);
        }

        // Build hourly chart data
        const hourlyData: HourlyData[] = [];
        for (let i = 0; i < 24; i++) {
          const h = i.toString().padStart(2, "0") + ":00";
          const env = envByHour.get(h);
          const pwr = powerByHour.get(h);
          const lx = luxByHour.get(h);
          const temp = env ? +(env.temps.reduce((a, b) => a + b, 0) / env.temps.length).toFixed(1) : 0;
          const rh = env ? +(env.rhs.reduce((a, b) => a + b, 0) / env.rhs.length).toFixed(0) : 0;
          const thi = temp > 0 ? +(0.8 * temp + (rh / 100) * (temp - 14.4) + 46.4).toFixed(1) : 0;
          const power = pwr ? +(pwr.reduce((a, b) => a + b, 0) / pwr.length).toFixed(0) : 0;
          const lux = lx ? +(lx.reduce((a, b) => a + b, 0) / lx.length).toFixed(1) : 0;
          hourlyData.push({ h, temp, rh, thi, power, lux });
        }
        setHourly(hourlyData);

        // Current readings (latest non-zero)
        const latestValid = [...hourlyData].reverse().find(d => d.temp > 0);
        if (latestValid) setCurrentTHI(latestValid.thi);
        if (energyRes?.length) setCurrentPower(energyRes[0].powerWatts);

        // THI from API
        const thiNode = (thiRes?.nodes || []).find((t: { nodeId: number }) => t.nodeId === nodeId);
        if (thiNode?.thi) setCurrentTHI(thiNode.thi);

        // Production
        const todayStr = new Date().toISOString().split("T")[0];
        const todayProd = (prodRes || []).find((p: { recordDate: string }) => p.recordDate?.startsWith(todayStr));
        if (todayProd) {
          setEggsToday(todayProd.eggsCollected);
          setRateToday(todayProd.productionRate);
        }

        // Weekly production
        const weeklyData: WeeklyData[] = (prodRes || []).slice(0, 7).reverse().map((p: { recordDate: string; productionRate: number; eggsCollected: number }) => ({
          day: new Date(p.recordDate).toLocaleDateString("th-TH", { weekday: "short", day: "numeric" }),
          rate: p.productionRate || 0,
          eggs: p.eggsCollected || 0,
          kwh: 0,
          thi: 0,
        }));
        setWeekly(weeklyData);

        // Cost
        if (costRes?.current) {
          setKwhToday(costRes.current.kwh || 0);
          setCostToday(costRes.current.costBaht || 0);
        }
      } catch (e) {
        console.error("Error fetching node data:", e);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [nodeId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-600" />
      </div>
    );
  }

  const thiInfo = getTHIInfo(currentTHI);
  const latest = hourly.filter(d => d.temp > 0).pop() || { temp: 0, rh: 0, lux: 0, power: 0, thi: 0, h: "" };

  return (
    <div className="space-y-4 pb-24 lg:pb-6">
      {/* ━━━ Header ━━━ */}
      <div className="flex items-center gap-3">
        <Link href="/dashboard" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-600 active:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400">
          <ChevronLeft size={18} />
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 truncate">{node.nodeName}</h1>
          <p className="text-xs text-zinc-400">{node.location} {node.breed ? `· ${node.breed}` : ""} {node.ageWeeks ? `· อายุ ${node.ageWeeks} สัปดาห์` : ""}</p>
        </div>
        <span className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${node.isOnline ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400" : "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400"}`}>
          <span className={`h-2 w-2 rounded-full ${node.isOnline ? "bg-emerald-500" : "bg-red-500"}`} />
          {node.isOnline ? "Online" : "Offline"}
        </span>
      </div>

      {/* ━━━ Time Toggle ━━━ */}
      <div className="flex gap-1 rounded-xl bg-zinc-100 p-1 dark:bg-zinc-800">
        {(["today", "week"] as const).map((t) => (
          <button key={t} onClick={() => setTimeRange(t)} className={`flex-1 rounded-lg py-2 text-xs font-medium transition ${timeRange === t ? "bg-white text-zinc-900 shadow dark:bg-zinc-700 dark:text-zinc-100" : "text-zinc-500 dark:text-zinc-400"}`}>
            {t === "today" ? "วันนี้" : "7 วัน"}
          </button>
        ))}
      </div>

      {/* ━━━ KPI Row 1 ━━━ */}
      <div className="grid grid-cols-2 gap-3">
        <KPICard label="THI" value={currentTHI > 0 ? currentTHI.toFixed(1) : "—"} badge={thiInfo.level} badgeColor={thiInfo.bg} accent={thiInfo.color}
          sparkline={hourly.some(d => d.thi > 0) ? <MiniLine data={hourly.filter(d => d.thi > 0)} dataKey="thi" color={thiInfo.stroke} /> : null} />
        <KPICard label="อัตราไข่" value={rateToday > 0 ? `${rateToday}%` : "—"} badge={eggsToday > 0 ? `${eggsToday} ฟอง` : "ยังไม่กรอก"} badgeColor="bg-emerald-500" accent="text-emerald-600 dark:text-emerald-400"
          sparkline={timeRange === "week" && weekly.length > 0 ? <MiniBar data={weekly} dataKey="rate" color="#10b981" /> : null} />
      </div>

      {/* ━━━ KPI Row 2 ━━━ */}
      <div className="grid grid-cols-3 gap-3">
        <MiniKPI icon={<Thermometer size={14} />} label="อุณหภูมิ" value={latest.temp > 0 ? `${latest.temp}°C` : "—"} status={latest.temp >= 20 && latest.temp <= 27 ? "good" : latest.temp <= 30 ? "warn" : "bad"} target="24-27°C" />
        <MiniKPI icon={<Droplets size={14} />} label="ความชื้น" value={latest.rh > 0 ? `${latest.rh}%` : "—"} status={latest.rh >= 60 && latest.rh <= 70 ? "good" : "warn"} target="60-70%" />
        <MiniKPI icon={<Lightbulb size={14} />} label="แสง" value={latest.lux > 0 ? `${latest.lux} Lux` : "—"} status={latest.lux >= 15 && latest.lux <= 20 ? "good" : latest.lux > 0 ? "warn" : "neutral"} target="15-20 Lux" />
      </div>

      {/* ━━━ KPI Row 3 ━━━ */}
      <div className="grid grid-cols-2 gap-3">
        <MiniKPI icon={<Zap size={14} />} label="พลังงานวันนี้" value={kwhToday > 0 ? `${kwhToday} kWh` : "—"} status="neutral" target={currentPower > 0 ? `${currentPower.toFixed(0)} W ขณะนี้` : ""} />
        <MiniKPI icon={<Coins size={14} />} label="ค่าไฟวันนี้" value={costToday > 0 ? `฿${costToday.toFixed(0)}` : "—"} status="neutral" target={eggsToday > 0 ? `฿${(costToday / eggsToday).toFixed(2)}/ฟอง` : ""} />
      </div>

      {/* ━━━ Chart: Temp & Humidity ━━━ */}
      {hourly.some(d => d.temp > 0) && (
        <ChartCard title="อุณหภูมิ & ความชื้น" subtitle="24 ชั่วโมง">
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={hourly} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ef4444" stopOpacity={0.15} /><stop offset="95%" stopColor="#ef4444" stopOpacity={0} /></linearGradient>
                <linearGradient id="rhGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} /><stop offset="95%" stopColor="#3b82f6" stopOpacity={0} /></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
              <XAxis dataKey="h" tick={{ fontSize: 10, fill: "#a1a1aa" }} tickLine={false} interval={3} />
              <YAxis tick={{ fontSize: 10, fill: "#a1a1aa" }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ backgroundColor: "#18181b", border: "none", borderRadius: 12, fontSize: 11, color: "#fff" }} />
              <Area type="monotone" dataKey="temp" name="อุณหภูมิ (°C)" stroke="#ef4444" fill="url(#tempGrad)" strokeWidth={2} dot={false} />
              <Area type="monotone" dataKey="rh" name="ความชื้น (%)" stroke="#3b82f6" fill="url(#rhGrad)" strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      )}

      {/* ━━━ Chart: THI ━━━ */}
      {hourly.some(d => d.thi > 0) && (
        <ChartCard title="THI Trend" subtitle={timeRange === "today" ? "24 ชั่วโมง" : "7 วัน"}>
          <ResponsiveContainer width="100%" height={150}>
            <AreaChart data={(timeRange === "today" ? hourly : weekly) as unknown as Record<string, unknown>[]} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs><linearGradient id="thiGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f97316" stopOpacity={0.2} /><stop offset="95%" stopColor="#f97316" stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
              <XAxis dataKey={timeRange === "today" ? "h" : "day"} tick={{ fontSize: 10, fill: "#a1a1aa" }} tickLine={false} interval={timeRange === "today" ? 3 : 0} />
              <YAxis domain={[70, 90]} tick={{ fontSize: 10, fill: "#a1a1aa" }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ backgroundColor: "#18181b", border: "none", borderRadius: 12, fontSize: 11, color: "#fff" }} />
              <Area type="monotone" dataKey="thi" name="THI" stroke="#f97316" fill="url(#thiGrad)" strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
          <div className="flex gap-2 mt-2 text-[9px] text-zinc-400 justify-center">
            <span className="flex items-center gap-1"><span className="h-1.5 w-3 rounded bg-emerald-400" /> &lt;74 ปกติ</span>
            <span className="flex items-center gap-1"><span className="h-1.5 w-3 rounded bg-yellow-400" /> 74-79 ระวัง</span>
            <span className="flex items-center gap-1"><span className="h-1.5 w-3 rounded bg-orange-400" /> 79-84 อันตราย</span>
            <span className="flex items-center gap-1"><span className="h-1.5 w-3 rounded bg-red-400" /> &gt;84 วิกฤต</span>
          </div>
        </ChartCard>
      )}

      {/* ━━━ Chart: Power ━━━ */}
      {hourly.some(d => d.power > 0) && (
        <ChartCard title="กำลังไฟฟ้า (W)" subtitle="24 ชั่วโมง">
          <ResponsiveContainer width="100%" height={130}>
            <BarChart data={hourly} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <XAxis dataKey="h" tick={{ fontSize: 10, fill: "#a1a1aa" }} tickLine={false} interval={3} />
              <YAxis tick={{ fontSize: 10, fill: "#a1a1aa" }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ backgroundColor: "#18181b", border: "none", borderRadius: 12, fontSize: 11, color: "#fff" }} />
              <Bar dataKey="power" name="กำลังไฟ (W)" fill="#8b5cf6" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      )}

      {/* ━━━ Weekly Production ━━━ */}
      {timeRange === "week" && weekly.length > 0 && (
        <ChartCard title="ผลผลิตรายวัน" subtitle="7 วัน">
          <ResponsiveContainer width="100%" height={150}>
            <BarChart data={weekly} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#a1a1aa" }} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#a1a1aa" }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ backgroundColor: "#18181b", border: "none", borderRadius: 12, fontSize: 11, color: "#fff" }} />
              <Bar dataKey="rate" name="อัตราไข่ (%)" fill="#10b981" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      )}

      {/* ━━━ Farm Info ━━━ */}
      <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-3">ข้อมูลโรงเรือน</h3>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <InfoRow label="จำนวนไก่" value={node.birds > 0 ? `${node.birds} ตัว` : "—"} />
          <InfoRow label="พื้นที่" value={node.areaM2 > 0 ? `${node.areaM2} ตร.ม.` : "—"} />
          <InfoRow label="ระบายอากาศ" value={node.ventilation || "—"} />
          <InfoRow label="โปรแกรมแสง" value={node.lightProgram || "—"} />
        </div>
      </div>

      {/* ━━━ Quick Actions ━━━ */}
      <div className="grid grid-cols-2 gap-3">
        <Link href="/production" className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-4 active:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="h-10 w-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white"><ClipboardPlus size={20} /></div>
          <div><p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">บันทึกผลผลิต</p><p className="text-[10px] text-zinc-400">กรอกข้อมูลวันนี้</p></div>
        </Link>
        <Link href="/history" className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-4 active:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="h-10 w-10 rounded-xl bg-blue-600 flex items-center justify-center text-white"><BarChart3 size={20} /></div>
          <div><p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">วิเคราะห์ข้อมูล</p><p className="text-[10px] text-zinc-400">ประวัติย้อนหลัง</p></div>
        </Link>
      </div>
    </div>
  );
}

// ─── Sub-components (unchanged) ─────────────────────

function KPICard({ label, value, badge, badgeColor, accent, sparkline }: { label: string; value: string; badge: string; badgeColor: string; accent: string; sparkline?: React.ReactNode; }) {
  return (<div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"><div className="flex items-center justify-between mb-1"><span className="text-[11px] text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">{label}</span><span className={`${badgeColor} text-white text-[10px] font-semibold px-2 py-0.5 rounded-full`}>{badge}</span></div><p className={`text-3xl font-extrabold tracking-tight ${accent}`}>{value}</p>{sparkline && <div className="mt-2 h-8">{sparkline}</div>}</div>);
}
function MiniKPI({ icon, label, value, status, target }: { icon: React.ReactNode; label: string; value: string; status: "good" | "warn" | "bad" | "neutral"; target: string; }) {
  const sc = { good: "border-emerald-200 dark:border-emerald-800", warn: "border-yellow-200 dark:border-yellow-800", bad: "border-red-200 dark:border-red-800", neutral: "border-zinc-200 dark:border-zinc-800" }[status];
  const dot = { good: "bg-emerald-500", warn: "bg-yellow-500", bad: "bg-red-500", neutral: "bg-zinc-400" }[status];
  return (<div className={`rounded-xl border ${sc} bg-white p-3 dark:bg-zinc-900`}><div className="flex items-center gap-1.5 mb-1"><span className="text-zinc-400 dark:text-zinc-500">{icon}</span><span className="text-[10px] text-zinc-400 truncate">{label}</span></div><p className="text-lg font-bold text-zinc-800 dark:text-zinc-200">{value}</p>{target && <div className="flex items-center gap-1 mt-1"><span className={`h-1.5 w-1.5 rounded-full ${dot}`} /><span className="text-[9px] text-zinc-400">{target}</span></div>}</div>);
}
function ChartCard({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode; }) {
  return (<div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"><div className="flex items-baseline justify-between mb-3"><h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">{title}</h3><span className="text-[10px] text-zinc-400">{subtitle}</span></div>{children}</div>);
}
function MiniLine({ data, dataKey, color }: { data: object[]; dataKey: string; color: string }) {
  return (<ResponsiveContainer width="100%" height="100%"><LineChart data={data}><Line type="monotone" dataKey={dataKey} stroke={color} strokeWidth={1.5} dot={false} /></LineChart></ResponsiveContainer>);
}
function MiniBar({ data, dataKey, color }: { data: object[]; dataKey: string; color: string }) {
  return (<ResponsiveContainer width="100%" height="100%"><BarChart data={data}><Bar dataKey={dataKey} fill={color} radius={[2, 2, 0, 0]} /></BarChart></ResponsiveContainer>);
}
function InfoRow({ label, value }: { label: string; value: string }) {
  return (<div><p className="text-zinc-400 dark:text-zinc-500">{label}</p><p className="font-medium text-zinc-700 dark:text-zinc-300">{value}</p></div>);
}
function getTHIInfo(thi: number) {
  if (thi < 74) return { level: "ปกติ", color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-500", stroke: "#10b981" };
  if (thi < 79) return { level: "ระวัง", color: "text-yellow-600 dark:text-yellow-400", bg: "bg-yellow-500", stroke: "#eab308" };
  if (thi < 84) return { level: "อันตราย", color: "text-orange-600 dark:text-orange-400", bg: "bg-orange-500", stroke: "#f97316" };
  return { level: "วิกฤต", color: "text-red-600 dark:text-red-400", bg: "bg-red-500", stroke: "#ef4444" };
}
function TempIcon() { return <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m0 0a3.5 3.5 0 110 3.5M12 15V3" /></svg>; }
function DropIcon() { return <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor"><path d="M10 2a.75.75 0 01.59.29l5.25 6.667a7.5 7.5 0 11-11.68 0L9.41 2.29A.75.75 0 0110 2z" /></svg>; }
function LightIcon() { return <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.383a14.406 14.406 0 01-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 10-7.517 0c.85.493 1.509 1.333 1.509 2.316V18" /></svg>; }
function BoltIcon() { return <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor"><path d="M11.983 1.907a.75.75 0 00-1.292-.657l-8.5 9.5A.75.75 0 002.75 12h6.572l-1.305 6.093a.75.75 0 001.292.657l8.5-9.5A.75.75 0 0017.25 8h-6.572l1.305-6.093z" /></svg>; }
function CoinIcon() { return <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>; }
function ClipIcon() { return <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" /></svg>; }
function ChartBarIcon() { return <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" /></svg>; }
