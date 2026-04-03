"use client";

import { useState, useEffect, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { User, Thermometer, Droplets, Zap, Lightbulb, X } from "lucide-react";

interface THINode {
  nodeId: number; nodeName: string; thi: number | null; level: string | null; temperature: number; humidity: number;
}

function getTHIStyle(level: string | null) {
  switch (level) {
    case "normal": return { bg: "bg-emerald-500", text: "text-emerald-600", label: "ปกติ", gradient: "from-emerald-50 to-emerald-100 dark:from-emerald-950/30 dark:to-emerald-900/20" };
    case "warning": return { bg: "bg-yellow-500", text: "text-yellow-600", label: "ระวัง", gradient: "from-yellow-50 to-yellow-100 dark:from-yellow-950/30 dark:to-yellow-900/20" };
    case "danger": return { bg: "bg-orange-500", text: "text-orange-600", label: "อันตราย", gradient: "from-orange-50 to-orange-100 dark:from-orange-950/30 dark:to-orange-900/20" };
    case "critical": return { bg: "bg-red-500", text: "text-red-600", label: "วิกฤต", gradient: "from-red-50 to-red-100 dark:from-red-950/30 dark:to-red-900/20" };
    default: return { bg: "bg-zinc-400", text: "text-zinc-500", label: "—", gradient: "from-zinc-50 to-zinc-100 dark:from-zinc-900/30 dark:to-zinc-800/20" };
  }
}

// ─── Fallback Data (used while loading or if API fails) ─
const FALLBACK_NODES: THINode[] = [
  { nodeId: 1, nodeName: "โรงเรือน A", thi: 80.1, level: "danger", temperature: 30.8, humidity: 68 },
  { nodeId: 2, nodeName: "โรงเรือน B", thi: 81.3, level: "danger", temperature: 31.5, humidity: 65 },
  { nodeId: 3, nodeName: "โรงเรือน C", thi: 78.5, level: "warning", temperature: 29.2, humidity: 71 },
  { nodeId: 4, nodeName: "โรงเรือน D", thi: null, level: null, temperature: 0, humidity: 0 },
  { nodeId: 5, nodeName: "โรงเรือน E", thi: 77.2, level: "warning", temperature: 28.8, humidity: 69 },
];
const FALLBACK_SENSORS = [
  { id: 1, online: true, temp: 30.8, rh: 68, power: 850, lux: 17 },
  { id: 2, online: true, temp: 31.5, rh: 65, power: 920, lux: 16 },
  { id: 3, online: true, temp: 29.2, rh: 71, power: 780, lux: 18 },
  { id: 4, online: false, temp: 0, rh: 0, power: 0, lux: 0 },
  { id: 5, online: true, temp: 28.8, rh: 69, power: 650, lux: 17 },
];
const FALLBACK_AVG_THI = 79.3;
const FALLBACK_AVG_LEVEL = "danger";

export default function LandingPage() {
  const router = useRouter();
  const [showLogin, setShowLogin] = useState(false);
  const [farmName, setFarmName] = useState("GFM IoT Farm");
  const [loading, setLoading] = useState(true);

  // Sensor nodes from /api/nodes
  const [sensors, setSensors] = useState(FALLBACK_SENSORS);
  const [totalNodes, setTotalNodes] = useState(FALLBACK_SENSORS.length);

  // THI data from /api/thi
  const [thiNodes, setThiNodes] = useState<THINode[]>(FALLBACK_NODES);
  const [avgTHI, setAvgTHI] = useState(FALLBACK_AVG_THI);
  const [avgLevel, setAvgLevel] = useState<string | null>(FALLBACK_AVG_LEVEL);

  useEffect(() => {
    let cancelled = false;

    async function fetchAll() {
      const results = await Promise.allSettled([
        fetch("/gfm-iot/api/farm").then(r => r.json()),
        fetch("/gfm-iot/api/nodes").then(r => r.json()),
        fetch("/gfm-iot/api/thi").then(r => r.json()),
      ]);

      if (cancelled) return;

      // Farm info
      if (results[0].status === "fulfilled" && results[0].value?.farm_name) {
        setFarmName(results[0].value.farm_name);
      }

      // Nodes → sensor cards
      if (results[1].status === "fulfilled" && Array.isArray(results[1].value) && results[1].value.length > 0) {
        const nodesData = results[1].value;
        setTotalNodes(nodesData.length);
        setSensors(nodesData.map((n: { id: number; isOnline: boolean; currentTemp: number; currentHumidity: number; currentPower: number; currentLux: number }) => ({
          id: n.id,
          online: n.isOnline,
          temp: n.currentTemp ?? 0,
          rh: n.currentHumidity ?? 0,
          power: n.currentPower ?? 0,
          lux: n.currentLux ?? 0,
        })));
      }

      // THI data
      if (results[2].status === "fulfilled" && results[2].value) {
        const thiData = results[2].value;
        if (thiData.average) {
          setAvgTHI(thiData.average.thi ?? FALLBACK_AVG_THI);
          setAvgLevel(thiData.average.level ?? FALLBACK_AVG_LEVEL);
        }
        if (Array.isArray(thiData.nodes) && thiData.nodes.length > 0) {
          setThiNodes(thiData.nodes.map((n: { nodeId: number; nodeName: string; thi: number | null; level: string | null; temperature: number; humidity: number }) => ({
            nodeId: n.nodeId,
            nodeName: n.nodeName,
            thi: n.thi,
            level: n.level,
            temperature: n.temperature,
            humidity: n.humidity,
          })));
        }
      }

      setLoading(false);
    }

    fetchAll();
    return () => { cancelled = true; };
  }, []);

  const online = sensors.filter(n => n.online);
  const avgStyle = getTHIStyle(avgLevel);
  const avgTemp = online.length > 0 ? +(online.reduce((s, n) => s + n.temp, 0) / online.length).toFixed(1) : 0;
  const avgRH = online.length > 0 ? +(online.reduce((s, n) => s + n.rh, 0) / online.length).toFixed(0) : 0;
  const totalPower = online.reduce((s, n) => s + n.power, 0);
  const avgLux = online.length > 0 ? +(online.reduce((s, n) => s + n.lux, 0) / online.length).toFixed(0) : 0;

  return (
    <div className="min-h-full bg-zinc-50 dark:bg-zinc-950">
      {/* ━━━ Top Bar ━━━ */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-zinc-200 dark:bg-zinc-900/90 dark:border-zinc-800">
        <div className="max-w-lg mx-auto flex items-center justify-between px-4 h-14">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-sm">
              🐔
            </div>
            <div>
              <h1 className="text-sm font-bold text-zinc-800 dark:text-zinc-100 leading-tight">{farmName}</h1>
              <p className="text-[10px] text-zinc-400">IoT Monitoring System</p>
            </div>
          </div>
          <button
            onClick={() => setShowLogin(true)}
            className="flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-medium text-white active:bg-emerald-700 transition"
          >
            <UserIcon />
            เข้าสู่ระบบ
          </button>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-5 space-y-4 pb-24">
        {/* ━━━ Loading Spinner ━━━ */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-12 gap-3">
            <svg className="animate-spin h-8 w-8 text-emerald-600" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <p className="text-xs text-zinc-400">กำลังโหลดข้อมูลฟาร์ม...</p>
          </div>
        )}

        {/* ━━━ THI Overview ━━━ */}
        {!loading && (
        <div className={`rounded-2xl bg-gradient-to-br ${avgStyle.gradient} p-5`}>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-widest text-zinc-500 dark:text-zinc-400">สถานะฟาร์มขณะนี้</p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className={`text-5xl font-extrabold tracking-tight ${avgStyle.text}`}>{avgTHI.toFixed(1)}</span>
                <span className="text-base text-zinc-400">THI</span>
              </div>
              <div className="mt-1.5 flex items-center gap-2">
                <span className={`${avgStyle.bg} text-white text-[10px] font-bold px-2 py-0.5 rounded-full`}>{avgStyle.label}</span>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">Temperature-Humidity Index</span>
              </div>
            </div>
            <div className="inline-flex items-center gap-1 rounded-full bg-white/60 dark:bg-zinc-800/60 px-2.5 py-1 text-xs text-zinc-600 dark:text-zinc-300">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              {online.length}/{totalNodes} online
            </div>
          </div>
          <div className="mt-4">
            <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-zinc-200/50 dark:bg-zinc-700/50">
              <div className="w-[30%] bg-emerald-400" /><div className="w-[20%] bg-yellow-400" /><div className="w-[25%] bg-orange-400" /><div className="w-[25%] bg-red-400" />
            </div>
            <div className="mt-1 flex justify-between text-[8px] text-zinc-400">
              <span>ปกติ &lt;74</span><span>ระวัง 74-79</span><span>อันตราย 79-84</span><span>วิกฤต &gt;84</span>
            </div>
          </div>
        </div>
        )}

        {/* ━━━ Sensor 2x2 ━━━ */}
        {!loading && (
        <div className="grid grid-cols-2 gap-3">
          <SensorCard icon={<TempIcon />} label="อุณหภูมิเฉลี่ย" value={`${avgTemp}°C`} status={avgTemp >= 20 && avgTemp <= 27 ? "good" : "warn"} range="เหมาะสม 24-27°C" />
          <SensorCard icon={<DropIcon />} label="ความชื้นเฉลี่ย" value={`${avgRH}%`} status={avgRH >= 60 && avgRH <= 70 ? "good" : "warn"} range="เหมาะสม 60-70%" />
          <SensorCard icon={<BoltIcon />} label="กำลังไฟรวม" value={`${totalPower.toLocaleString()} W`} status="neutral" range={`${totalNodes} โรงเรือน`} />
          <SensorCard icon={<LightIcon />} label="แสงเฉลี่ย" value={`${avgLux} Lux`} status={avgLux >= 15 && avgLux <= 20 ? "good" : "warn"} range="เหมาะสม 15-20 Lux" />
        </div>
        )}

        {/* ━━━ Node Cards ━━━ */}
        {!loading && (
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-3">โรงเรือนทั้งหมด</h2>
          <div className="space-y-2.5">
            {thiNodes.map((node) => {
              const style = getTHIStyle(node.level);
              const isOnline = node.thi !== null;
              return (
                <div key={node.nodeId} className="rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 p-4">
                  <div className="flex items-center gap-3">
                    <span className={`shrink-0 h-2.5 w-2.5 rounded-full ${isOnline ? "bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.5)]" : "bg-zinc-300 dark:bg-zinc-600"}`} />
                    <p className="flex-1 text-sm font-semibold text-zinc-800 dark:text-zinc-200">{node.nodeName}</p>
                    {isOnline ? (
                      <span className={`${style.bg} text-white text-xs font-bold px-2.5 py-1 rounded-lg`}>THI {node.thi?.toFixed(1)}</span>
                    ) : (
                      <span className="text-xs text-zinc-400 bg-zinc-100 dark:bg-zinc-800 px-2.5 py-1 rounded-lg">ออฟไลน์</span>
                    )}
                  </div>
                  {isOnline && (
                    <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                      <MiniMetric label="อุณหภูมิ" value={`${node.temperature.toFixed(1)}°C`} />
                      <MiniMetric label="ความชื้น" value={`${node.humidity.toFixed(0)}%`} />
                      <MiniMetric label="สถานะ" value={style.label} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        )}

        {/* ━━━ Info ━━━ */}
        <div className="rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 p-4">
          <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">เกี่ยวกับระบบ</h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            ระบบ GFM IoT Farm ติดตามสภาพแวดล้อมในโรงเรือนไก่ไข่แบบ Real-time
            ผ่าน ESP32 sensor nodes 5 จุด วัดอุณหภูมิ ความชื้น กำลังไฟฟ้า
            และความเข้มแสง พร้อมคำนวณ THI เพื่อเฝ้าระวัง heat stress
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[10px]">
            <div className="rounded-lg bg-zinc-50 dark:bg-zinc-800 p-2"><p className="font-bold text-sm text-emerald-600">5</p><p className="text-zinc-400">Sensor Nodes</p></div>
            <div className="rounded-lg bg-zinc-50 dark:bg-zinc-800 p-2"><p className="font-bold text-sm text-emerald-600">3</p><p className="text-zinc-400">ประเภท Sensor</p></div>
            <div className="rounded-lg bg-zinc-50 dark:bg-zinc-800 p-2"><p className="font-bold text-sm text-emerald-600">24/7</p><p className="text-zinc-400">Real-time</p></div>
          </div>
        </div>

        {/* ━━━ Login CTA ━━━ */}
        <button
          onClick={() => setShowLogin(true)}
          className="block w-full rounded-xl bg-emerald-600 p-4 text-center active:bg-emerald-700 transition"
        >
          <p className="text-white font-semibold text-sm">เข้าสู่ระบบเพื่อดูข้อมูลเพิ่มเติม</p>
          <p className="text-emerald-200 text-[10px] mt-1">วิเคราะห์ข้อมูล · บันทึกผลผลิต · ตั้งค่าแจ้งเตือน</p>
        </button>

        {/* Footer */}
        <div className="text-center text-[10px] text-zinc-400 pt-2">
          <p>โครงการวิจัย IoT ติดตามพลังงานฟาร์มไก่ไข่ NRRU 2569</p>
          <p className="mt-0.5">คณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยราชภัฏนครราชสีมา</p>
        </div>
      </main>

      {/* ━━━ Login Modal ━━━ */}
      {showLogin && (
        <LoginModal
          onClose={() => setShowLogin(false)}
          onSuccess={() => {
            setShowLogin(false);
            router.push("/dashboard");
            router.refresh();
          }}
        />
      )}
    </div>
  );
}

// ─── Login Modal ────────────────────────────────────
function LoginModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const csrfRes = await fetch("/gfm-iot/api/auth/csrf");
      const { csrfToken } = await csrfRes.json();
      const res = await fetch("/gfm-iot/api/auth/callback/credentials", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ username, password, csrfToken, redirect: "false", json: "true" }),
      });
      const data = await res.json();
      if (data?.url) {
        onSuccess();
      } else {
        setError("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");
      }
    } catch {
      setError("เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative w-full max-w-sm bg-white dark:bg-zinc-900 rounded-t-3xl sm:rounded-2xl shadow-2xl animate-[slideUp_0.3s_ease-out]">
        {/* Handle bar (mobile) */}
        <div className="flex justify-center pt-3 sm:hidden">
          <div className="w-10 h-1 rounded-full bg-zinc-300 dark:bg-zinc-700" />
        </div>

        {/* Close button */}
        <button onClick={onClose} className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 transition">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="p-6 pt-5 sm:pt-6">
          {/* Header */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-900/30 mb-3">
              <span className="text-2xl">🐔</span>
            </div>
            <h2 className="text-lg font-bold text-zinc-800 dark:text-zinc-100">เข้าสู่ระบบ</h2>
            <p className="text-xs text-zinc-400 mt-1">GFM IoT Farm Monitoring</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-xs rounded-xl px-4 py-3 border border-red-100 dark:border-red-800/50">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="modal-username" className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">ชื่อผู้ใช้</label>
              <input
                id="modal-username"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-4 py-3 text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none transition"
                placeholder="username"
                autoFocus
              />
            </div>

            <div>
              <label htmlFor="modal-password" className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">รหัสผ่าน</label>
              <input
                id="modal-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-4 py-3 text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none transition"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-medium py-3 rounded-xl transition focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:ring-offset-2 text-sm"
            >
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                  กำลังเข้าสู่ระบบ...
                </span>
              ) : "เข้าสู่ระบบ"}
            </button>
          </form>

          <p className="text-center text-[10px] text-zinc-400 mt-5 pb-2">
            สำหรับเกษตรกรและนักวิจัย
          </p>
        </div>
      </div>

      <style jsx>{`
        @keyframes slideUp {
          from { transform: translateY(100%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @media (min-width: 640px) {
          @keyframes slideUp {
            from { transform: scale(0.95); opacity: 0; }
            to { transform: scale(1); opacity: 1; }
          }
        }
      `}</style>
    </div>
  );
}

// ─── Sub-components ─────────────────────────────────
function SensorCard({ icon, label, value, status, range }: { icon: React.ReactNode; label: string; value: string; status: "good" | "warn" | "neutral"; range: string; }) {
  const border = { good: "border-emerald-200 dark:border-emerald-800/50", warn: "border-yellow-200 dark:border-yellow-800/50", neutral: "border-zinc-200 dark:border-zinc-800" }[status];
  const dot = { good: "bg-emerald-500", warn: "bg-yellow-500", neutral: "bg-zinc-400" }[status];
  return (
    <div className={`rounded-xl border ${border} bg-white p-3.5 dark:bg-zinc-900`}>
      <div className="flex items-center gap-1.5 mb-2"><span className="text-zinc-400">{icon}</span><span className="text-[10px] text-zinc-400 truncate">{label}</span></div>
      <p className="text-xl font-bold text-zinc-800 dark:text-zinc-200">{value}</p>
      <div className="flex items-center gap-1 mt-1.5"><span className={`h-1.5 w-1.5 rounded-full ${dot}`} /><span className="text-[9px] text-zinc-400">{range}</span></div>
    </div>
  );
}

function MiniMetric({ label, value }: { label: string; value: string }) {
  return <div className="rounded-lg bg-zinc-50 dark:bg-zinc-800/50 py-1.5 px-1"><p className="text-[9px] text-zinc-400">{label}</p><p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">{value}</p></div>;
}

// ─── Icons ──────────────────────────────────────────
function UserIcon() { return <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" /></svg>; }
function TempIcon() { return <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m0 0a3.5 3.5 0 110 3.5M12 15V3" /></svg>; }
function DropIcon() { return <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor"><path d="M10 2a.75.75 0 01.59.29l5.25 6.667a7.5 7.5 0 11-11.68 0L9.41 2.29A.75.75 0 0110 2z" /></svg>; }
function BoltIcon() { return <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor"><path d="M11.983 1.907a.75.75 0 00-1.292-.657l-8.5 9.5A.75.75 0 002.75 12h6.572l-1.305 6.093a.75.75 0 001.292.657l8.5-9.5A.75.75 0 0017.25 8h-6.572l1.305-6.093z" /></svg>; }
function LightIcon() { return <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.383a14.406 14.406 0 01-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 10-7.517 0c.85.493 1.509 1.333 1.509 2.316V18" /></svg>; }
