"use client";

import { useState } from "react";
import Link from "next/link";
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";

// ─── Mock realtime data ─────────────────────────────
function mockHourly() {
  return Array.from({ length: 24 }, (_, i) => {
    const h = `${String(i).padStart(2, "0")}:00`;
    const base = 26 + Math.sin((i - 6) / 3.8) * 5;
    const temp = +(base + (Math.random() - 0.5) * 2).toFixed(1);
    const rh = +(68 - (temp - 28) * 1.5 + (Math.random() - 0.5) * 5).toFixed(0);
    const thi = +(0.8 * temp + (rh / 100) * (temp - 14.4) + 46.4).toFixed(1);
    const power = +(temp > 28 ? 600 + (temp - 28) * 200 : 300 + Math.random() * 200).toFixed(0);
    const lux = i >= 4 && i < 20 ? +(16 + (Math.random() - 0.5) * 4).toFixed(1) : +(Math.random() * 2).toFixed(1);
    return { h, temp, rh, thi, power, lux };
  });
}

function mockWeekly() {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const day = d.toLocaleDateString("th-TH", { weekday: "short", day: "numeric" });
    const rate = +(82 + Math.random() * 10).toFixed(1);
    const eggs = Math.round(rate * 5);
    const kwh = +(18 + Math.random() * 8).toFixed(1);
    const thi = +(76 + Math.random() * 6).toFixed(1);
    return { day, rate, eggs, kwh, thi };
  });
}

interface Props {
  nodeId: number;
  nodeName: string;
  birds: number;
  areaM2: number;
  ventilation: string;
  lightProgram: string;
}

export default function FarmDashboardClient({ nodeId, nodeName, birds, areaM2, ventilation, lightProgram }: Props) {
  const [timeRange, setTimeRange] = useState<"today" | "week">("today");
  const hourly = mockHourly();
  const weekly = mockWeekly();
  const latest = hourly[hourly.length - 1];

  // Today's mock production
  const eggsToday = Math.round(birds * 0.86);
  const rateToday = +((eggsToday / birds) * 100).toFixed(1);
  const kwhToday = 18.4;
  const costToday = 72;

  const thiInfo = getTHIInfo(latest.thi);

  return (
    <div className="space-y-4">
      {/* ━━━ Time Toggle ━━━ */}
      <div className="flex gap-1 rounded-xl bg-zinc-100 p-1 dark:bg-zinc-800">
        {(["today", "week"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTimeRange(t)}
            className={`flex-1 rounded-lg py-2 text-xs font-medium transition ${
              timeRange === t
                ? "bg-white text-zinc-900 shadow dark:bg-zinc-700 dark:text-zinc-100"
                : "text-zinc-500 dark:text-zinc-400"
            }`}
          >
            {t === "today" ? "วันนี้" : "7 วัน"}
          </button>
        ))}
      </div>

      {/* ━━━ KPI Row 1: Primary metrics (DAX-style) ━━━ */}
      <div className="grid grid-cols-2 gap-3">
        {/* THI Card — Primary KPI */}
        <KPICard
          label="THI"
          value={latest.thi.toString()}
          badge={thiInfo.level}
          badgeColor={thiInfo.bg}
          accent={thiInfo.color}
          sparkline={
            <MiniLine data={hourly} dataKey="thi" color={thiInfo.stroke} />
          }
        />

        {/* Egg Production — Primary KPI */}
        <KPICard
          label="อัตราไข่"
          value={`${rateToday}%`}
          badge={`${eggsToday} ฟอง`}
          badgeColor="bg-emerald-500"
          accent="text-emerald-600 dark:text-emerald-400"
          sparkline={
            timeRange === "week"
              ? <MiniBar data={weekly} dataKey="rate" color="#10b981" />
              : null
          }
        />
      </div>

      {/* ━━━ KPI Row 2: Environmental ━━━ */}
      <div className="grid grid-cols-3 gap-3">
        <MiniKPI
          icon={<TempIcon />}
          label="อุณหภูมิ"
          value={`${latest.temp}°C`}
          status={latest.temp >= 20 && latest.temp <= 27 ? "good" : latest.temp <= 30 ? "warn" : "bad"}
          target="24-27°C"
        />
        <MiniKPI
          icon={<DropIcon />}
          label="ความชื้น"
          value={`${latest.rh}%`}
          status={latest.rh >= 60 && latest.rh <= 70 ? "good" : "warn"}
          target="60-70%"
        />
        <MiniKPI
          icon={<LightIcon />}
          label="แสง"
          value={`${latest.lux} Lux`}
          status={latest.lux >= 15 && latest.lux <= 20 ? "good" : latest.lux > 0 ? "warn" : "bad"}
          target="15-20 Lux"
        />
      </div>

      {/* ━━━ KPI Row 3: Energy & Cost ━━━ */}
      <div className="grid grid-cols-2 gap-3">
        <MiniKPI
          icon={<BoltIcon />}
          label="พลังงานวันนี้"
          value={`${kwhToday} kWh`}
          status="neutral"
          target={`${latest.power} W ขณะนี้`}
        />
        <MiniKPI
          icon={<CoinIcon />}
          label="ค่าไฟวันนี้"
          value={`฿${costToday}`}
          status="neutral"
          target={`฿${(costToday / eggsToday).toFixed(2)}/ฟอง`}
        />
      </div>

      {/* ━━━ Chart: Temperature & Humidity (24h) ━━━ */}
      <ChartCard title="อุณหภูมิ & ความชื้น" subtitle="24 ชั่วโมง">
        <ResponsiveContainer width="100%" height={180}>
          <AreaChart data={hourly} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="rhGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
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

      {/* ━━━ Chart: THI Trend ━━━ */}
      <ChartCard title="THI Trend" subtitle={timeRange === "today" ? "24 ชั่วโมง" : "7 วัน"}>
        <ResponsiveContainer width="100%" height={150}>
          <AreaChart data={(timeRange === "today" ? hourly : weekly) as Record<string, unknown>[]} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="thiGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f97316" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
              </linearGradient>
            </defs>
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

      {/* ━━━ Chart: Power Usage ━━━ */}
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

      {/* ━━━ Weekly Production (if week view) ━━━ */}
      {timeRange === "week" && (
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

      {/* ━━━ Farm Info Card ━━━ */}
      <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-3">ข้อมูลโรงเรือน</h3>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <InfoRow label="จำนวนไก่" value={`${birds} ตัว`} />
          <InfoRow label="พื้นที่" value={`${areaM2} ตร.ม.`} />
          <InfoRow label="ระบายอากาศ" value={ventilation} />
          <InfoRow label="โปรแกรมแสง" value={lightProgram} />
        </div>
      </div>

      {/* ━━━ Quick Actions ━━━ */}
      <div className="grid grid-cols-2 gap-3">
        <Link href="/production" className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-4 active:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="h-10 w-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white">
            <ClipIcon />
          </div>
          <div>
            <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">บันทึกผลผลิต</p>
            <p className="text-[10px] text-zinc-400">กรอกข้อมูลวันนี้</p>
          </div>
        </Link>
        <Link href="/history" className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-4 active:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="h-10 w-10 rounded-xl bg-blue-600 flex items-center justify-center text-white">
            <ChartBarIcon />
          </div>
          <div>
            <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">วิเคราะห์ข้อมูล</p>
            <p className="text-[10px] text-zinc-400">ประวัติย้อนหลัง</p>
          </div>
        </Link>
      </div>
    </div>
  );
}

// ─── DAX-Style KPI Card ─────────────────────────────
function KPICard({ label, value, badge, badgeColor, accent, sparkline }: {
  label: string; value: string; badge: string; badgeColor: string; accent: string;
  sparkline?: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-center justify-between mb-1">
        <span className="text-[11px] text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">{label}</span>
        <span className={`${badgeColor} text-white text-[10px] font-semibold px-2 py-0.5 rounded-full`}>{badge}</span>
      </div>
      <p className={`text-3xl font-extrabold tracking-tight ${accent}`}>{value}</p>
      {sparkline && <div className="mt-2 h-8">{sparkline}</div>}
    </div>
  );
}

// ─── Mini KPI Tile ──────────────────────────────────
function MiniKPI({ icon, label, value, status, target }: {
  icon: React.ReactNode; label: string; value: string; status: "good" | "warn" | "bad" | "neutral"; target: string;
}) {
  const statusColor = {
    good: "border-emerald-200 dark:border-emerald-800",
    warn: "border-yellow-200 dark:border-yellow-800",
    bad: "border-red-200 dark:border-red-800",
    neutral: "border-zinc-200 dark:border-zinc-800",
  }[status];
  const dot = {
    good: "bg-emerald-500",
    warn: "bg-yellow-500",
    bad: "bg-red-500",
    neutral: "bg-zinc-400",
  }[status];

  return (
    <div className={`rounded-xl border ${statusColor} bg-white p-3 dark:bg-zinc-900`}>
      <div className="flex items-center gap-1.5 mb-1">
        <span className="text-zinc-400 dark:text-zinc-500">{icon}</span>
        <span className="text-[10px] text-zinc-400 truncate">{label}</span>
      </div>
      <p className="text-lg font-bold text-zinc-800 dark:text-zinc-200">{value}</p>
      <div className="flex items-center gap-1 mt-1">
        <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
        <span className="text-[9px] text-zinc-400">{target}</span>
      </div>
    </div>
  );
}

// ─── Chart Card wrapper ─────────────────────────────
function ChartCard({ title, subtitle, children }: {
  title: string; subtitle: string; children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-baseline justify-between mb-3">
        <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">{title}</h3>
        <span className="text-[10px] text-zinc-400">{subtitle}</span>
      </div>
      {children}
    </div>
  );
}

// ─── Mini Sparkline Charts ──────────────────────────
function MiniLine({ data, dataKey, color }: { data: Record<string, unknown>[]; dataKey: string; color: string }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data}>
        <Line type="monotone" dataKey={dataKey} stroke={color} strokeWidth={1.5} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

function MiniBar({ data, dataKey, color }: { data: Record<string, unknown>[]; dataKey: string; color: string }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data}>
        <Bar dataKey={dataKey} fill={color} radius={[2, 2, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-zinc-400 dark:text-zinc-500">{label}</p>
      <p className="font-medium text-zinc-700 dark:text-zinc-300">{value}</p>
    </div>
  );
}

// ─── Helper ─────────────────────────────────────────
function getTHIInfo(thi: number) {
  if (thi < 74) return { level: "ปกติ", color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-500", stroke: "#10b981" };
  if (thi < 79) return { level: "ระวัง", color: "text-yellow-600 dark:text-yellow-400", bg: "bg-yellow-500", stroke: "#eab308" };
  if (thi < 84) return { level: "อันตราย", color: "text-orange-600 dark:text-orange-400", bg: "bg-orange-500", stroke: "#f97316" };
  return { level: "วิกฤต", color: "text-red-600 dark:text-red-400", bg: "bg-red-500", stroke: "#ef4444" };
}

// ─── Icons ──────────────────────────────────────────
function TempIcon() { return <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m0 0a3.5 3.5 0 110 3.5M12 15V3" /></svg>; }
function DropIcon() { return <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor"><path d="M10 2a.75.75 0 01.59.29l5.25 6.667a7.5 7.5 0 11-11.68 0L9.41 2.29A.75.75 0 0110 2z" /></svg>; }
function LightIcon() { return <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.383a14.406 14.406 0 01-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 10-7.517 0c.85.493 1.509 1.333 1.509 2.316V18" /></svg>; }
function BoltIcon() { return <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor"><path d="M11.983 1.907a.75.75 0 00-1.292-.657l-8.5 9.5A.75.75 0 002.75 12h6.572l-1.305 6.093a.75.75 0 001.292.657l8.5-9.5A.75.75 0 0017.25 8h-6.572l1.305-6.093z" /></svg>; }
function CoinIcon() { return <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>; }
function ClipIcon() { return <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" /></svg>; }
function ChartBarIcon() { return <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" /></svg>; }
