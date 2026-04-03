"use client";

import { useEffect, useRef } from "react";
import { motion, useSpring, useMotionValue } from "framer-motion";
import { Info, Thermometer, Droplets, SmilePlus, ThermometerSun, Flame, ShieldAlert } from "lucide-react";
import { getTHILevel } from "@/lib/thi-calculator";
import type { THILevel } from "@/types";

interface THIGaugeProps {
  value: number;
  size?: number;
  temperature?: number;
  humidity?: number;
}

interface StatusInfo {
  Icon: React.ComponentType<{ size?: number; className?: string; strokeWidth?: number; style?: React.CSSProperties }>;
  title: string;
  desc: string;
  action: string;
  color: string;
  bgFrom: string;
  bgTo: string;
  barColor: string;
}

function getStatus(level: THILevel): StatusInfo {
  switch (level) {
    case "normal":
      return {
        Icon: SmilePlus, title: "สภาพดี", desc: "ไก่สบาย ผลผลิตปกติ",
        action: "ไม่ต้องดำเนินการ",
        color: "#059669", bgFrom: "from-emerald-50", bgTo: "to-emerald-100 dark:from-emerald-950/40 dark:to-emerald-900/20",
        barColor: "bg-emerald-500",
      };
    case "warning":
      return {
        Icon: ThermometerSun, title: "เริ่มร้อน", desc: "ไก่เริ่มเครียด ผลผลิตอาจลดลง",
        action: "ตรวจสอบพัดลมและน้ำ",
        color: "#ca8a04", bgFrom: "from-yellow-50", bgTo: "to-yellow-100 dark:from-yellow-950/40 dark:to-yellow-900/20",
        barColor: "bg-yellow-500",
      };
    case "danger":
      return {
        Icon: Flame, title: "ร้อนมาก", desc: "ไก่เครียดจากความร้อน ผลผลิตลดลง",
        action: "เปิดพัดลมเต็มกำลัง + เพิ่มน้ำ",
        color: "#ea580c", bgFrom: "from-orange-50", bgTo: "to-orange-100 dark:from-orange-950/40 dark:to-orange-900/20",
        barColor: "bg-orange-500",
      };
    case "critical":
      return {
        Icon: ShieldAlert, title: "อันตราย!", desc: "ไก่เสี่ยงตาย ต้องแก้ไขทันที",
        action: "ระบายอากาศ + พ่นน้ำ ด่วน!",
        color: "#dc2626", bgFrom: "from-red-50", bgTo: "to-red-100 dark:from-red-950/40 dark:to-red-900/20",
        barColor: "bg-red-500",
      };
  }
}

export default function THIGauge({ value, temperature, humidity }: THIGaugeProps) {
  const level = getTHILevel(value);
  const status = getStatus(level);

  // Animated number
  const numMv = useMotionValue(60);
  const numSpring = useSpring(numMv, { stiffness: 50, damping: 18 });
  const numRef = useRef<HTMLSpanElement>(null);

  useEffect(() => { numMv.set(value); }, [value, numMv]);
  useEffect(() => {
    const unsub = numSpring.on("change", (v) => { if (numRef.current) numRef.current.textContent = v.toFixed(1); });
    return unsub;
  }, [numSpring]);

  // Bar position (0-100%)
  const percent = Math.max(0, Math.min(100, ((value - 60) / 35) * 100));

  return (
    <div className={`w-full rounded-2xl bg-gradient-to-br ${status.bgFrom} ${status.bgTo} p-5`}>

      {/* ━━━ Row 1: Icon + Status + THI number ━━━ */}
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl flex items-center justify-center" style={{ backgroundColor: status.color + "18" }}>
          <status.Icon size={24} style={{ color: status.color }} strokeWidth={1.8} />
        </div>
        <div className="flex-1">
          <p className="text-lg font-bold" style={{ color: status.color }}>{status.title}</p>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">{status.desc}</p>
        </div>
        <div className="text-right">
          <span ref={numRef} className="text-3xl font-extrabold" style={{ color: status.color }}>
            {value.toFixed(1)}
          </span>
          <p className="text-[10px] text-zinc-400 -mt-0.5">ค่า THI</p>
        </div>
      </div>

      {/* ━━━ Row 2: Action recommendation ━━━ */}
      <div className="mt-3 flex items-center gap-2 rounded-xl bg-white/70 dark:bg-zinc-800/70 px-3 py-2">
        <Info className="w-4 h-4 shrink-0" style={{ color: status.color }} />
        <p className="text-xs font-medium" style={{ color: status.color }}>{status.action}</p>
      </div>

      {/* ━━━ Row 3: Visual bar ━━━ */}
      <div className="mt-3">
        <div className="relative">
          <div className="flex h-2 w-full overflow-hidden rounded-full bg-zinc-200/60 dark:bg-zinc-700/40">
            <div className="w-[40%] bg-emerald-400/40" />
            <div className="w-[14%] bg-yellow-400/40" />
            <div className="w-[14%] bg-orange-400/40" />
            <div className="w-[32%] bg-red-400/40" />
          </div>
          <motion.div
            className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-white dark:border-zinc-900 shadow-md"
            style={{ backgroundColor: status.color }}
            animate={{ left: `calc(${percent}% - 8px)` }}
            transition={{ type: "spring", stiffness: 50, damping: 18 }}
          />
        </div>
        <div className="flex justify-between mt-1 text-[9px] text-zinc-400">
          <span>สบาย</span>
          <span>เริ่มร้อน</span>
          <span>ร้อนมาก</span>
          <span>อันตราย</span>
        </div>
      </div>

      {/* ━━━ Row 4: Temp + Humidity ━━━ */}
      {(temperature != null || humidity != null) && (
        <div className="grid grid-cols-2 gap-2 mt-3">
          {temperature != null && (
            <div className="rounded-xl bg-white/60 dark:bg-zinc-800/50 px-3 py-2 flex items-center gap-2.5">
              <Thermometer size={18} className="text-orange-500 shrink-0" strokeWidth={1.5} />
              <div>
                <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200">{temperature.toFixed(1)}°C</p>
                <p className="text-[9px] text-zinc-400">อุณหภูมิ</p>
              </div>
            </div>
          )}
          {humidity != null && (
            <div className="rounded-xl bg-white/60 dark:bg-zinc-800/50 px-3 py-2 flex items-center gap-2.5">
              <Droplets size={18} className="text-blue-500 shrink-0" strokeWidth={1.5} />
              <div>
                <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200">{humidity.toFixed(0)}%</p>
                <p className="text-[9px] text-zinc-400">ความชื้น</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
