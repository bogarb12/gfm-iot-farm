"use client";

import { useState } from "react";

// ─── Mock Data ──────────────────────────────────────
interface Alert {
  id: number;
  nodeId: number;
  nodeName: string;
  metric: string;
  value: string;
  threshold: string;
  severity: "critical" | "danger" | "warning" | "info";
  timeAgo: string;
  isRead: boolean;
}

const MOCK_ALERTS: Alert[] = [
  { id: 1, nodeId: 2, nodeName: "Node B (โรงเรือน 2)", metric: "THI", value: "86.2", threshold: "> 84", severity: "critical", timeAgo: "5 นาทีที่แล้ว", isRead: false },
  { id: 2, nodeId: 1, nodeName: "Node A (โรงเรือน 1)", metric: "อุณหภูมิ", value: "35.8 °C", threshold: "> 35 °C", severity: "danger", timeAgo: "12 นาทีที่แล้ว", isRead: false },
  { id: 3, nodeId: 3, nodeName: "Node C (โรงเรือน 3)", metric: "ความชื้น", value: "42.1 %RH", threshold: "< 50 %RH", severity: "warning", timeAgo: "28 นาทีที่แล้ว", isRead: false },
  { id: 4, nodeId: 2, nodeName: "Node B (โรงเรือน 2)", metric: "พลังงาน", value: "245 W", threshold: "> 200 W", severity: "warning", timeAgo: "1 ชั่วโมงที่แล้ว", isRead: true },
  { id: 5, nodeId: 1, nodeName: "Node A (โรงเรือน 1)", metric: "แสงสว่าง", value: "85 Lux", threshold: "< 100 Lux (ช่วงเปิดไฟ)", severity: "warning", timeAgo: "2 ชั่วโมงที่แล้ว", isRead: true },
  { id: 6, nodeId: 3, nodeName: "Node C (โรงเรือน 3)", metric: "THI", value: "80.5", threshold: "> 79", severity: "danger", timeAgo: "3 ชั่วโมงที่แล้ว", isRead: true },
  { id: 7, nodeId: 1, nodeName: "Node A (โรงเรือน 1)", metric: "Sensor Offline", value: "ไม่ได้รับข้อมูล 15 นาที", threshold: "> 10 นาที", severity: "info", timeAgo: "5 ชั่วโมงที่แล้ว", isRead: true },
  { id: 8, nodeId: 2, nodeName: "Node B (โรงเรือน 2)", metric: "อุณหภูมิ", value: "36.2 °C", threshold: "> 35 °C", severity: "danger", timeAgo: "6 ชั่วโมงที่แล้ว", isRead: true },
];

const SEVERITY_ICON: Record<Alert["severity"], string> = {
  critical: "\uD83D\uDD34",
  danger: "\uD83D\uDFE0",
  warning: "\uD83D\uDFE1",
  info: "\u26AA",
};

const SEVERITY_LABEL: Record<Alert["severity"], string> = {
  critical: "วิกฤต",
  danger: "อันตราย",
  warning: "เตือน",
  info: "แจ้งเตือน",
};

const SEVERITY_STYLE: Record<Alert["severity"], string> = {
  critical: "border-red-300 bg-red-50 dark:border-red-800 dark:bg-red-950/30",
  danger: "border-orange-300 bg-orange-50 dark:border-orange-800 dark:bg-orange-950/30",
  warning: "border-yellow-300 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950/30",
  info: "border-zinc-300 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800/50",
};

export default function AlertsPage() {
  const [alerts] = useState<Alert[]>(MOCK_ALERTS);
  const [showSettings, setShowSettings] = useState(false);

  // Settings state
  const [thiWarning, setThiWarning] = useState(79);
  const [thiCritical, setThiCritical] = useState(84);
  const [tempMin, setTempMin] = useState(20);
  const [tempMax, setTempMax] = useState(35);
  const [rhMin, setRhMin] = useState(50);
  const [rhMax, setRhMax] = useState(80);
  const [luxMin, setLuxMin] = useState(100);
  const [lineConnected] = useState(true);

  const unreadCount = alerts.filter((a) => !a.isRead).length;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-zinc-800 dark:text-zinc-100">
            การแจ้งเตือน
          </h1>
          {unreadCount > 0 && (
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              ยังไม่อ่าน {unreadCount} รายการ
            </p>
          )}
        </div>
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="rounded-lg bg-zinc-800 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-200 dark:text-zinc-900 dark:hover:bg-zinc-300 transition-colors"
        >
          {showSettings ? "ปิดตั้งค่า" : "ตั้งค่าเกณฑ์"}
        </button>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 mb-6">
          <h2 className="text-lg font-semibold text-zinc-700 dark:text-zinc-200 mb-4">
            ตั้งค่าเกณฑ์แจ้งเตือน
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* THI */}
            <div>
              <h3 className="text-sm font-medium text-zinc-600 dark:text-zinc-300 mb-3">THI Thresholds</h3>
              <div className="space-y-2">
                <div>
                  <label className="text-xs text-zinc-500 dark:text-zinc-400">เตือน (Warning)</label>
                  <input
                    type="number"
                    value={thiWarning}
                    onChange={(e) => setThiWarning(+e.target.value)}
                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-500 dark:text-zinc-400">วิกฤต (Critical)</label>
                  <input
                    type="number"
                    value={thiCritical}
                    onChange={(e) => setThiCritical(+e.target.value)}
                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                  />
                </div>
              </div>
            </div>

            {/* Temperature */}
            <div>
              <h3 className="text-sm font-medium text-zinc-600 dark:text-zinc-300 mb-3">อุณหภูมิ (°C)</h3>
              <div className="space-y-2">
                <div>
                  <label className="text-xs text-zinc-500 dark:text-zinc-400">ต่ำสุด</label>
                  <input
                    type="number"
                    value={tempMin}
                    onChange={(e) => setTempMin(+e.target.value)}
                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-500 dark:text-zinc-400">สูงสุด</label>
                  <input
                    type="number"
                    value={tempMax}
                    onChange={(e) => setTempMax(+e.target.value)}
                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                  />
                </div>
              </div>
            </div>

            {/* Humidity */}
            <div>
              <h3 className="text-sm font-medium text-zinc-600 dark:text-zinc-300 mb-3">ความชื้น (%RH)</h3>
              <div className="space-y-2">
                <div>
                  <label className="text-xs text-zinc-500 dark:text-zinc-400">ต่ำสุด</label>
                  <input
                    type="number"
                    value={rhMin}
                    onChange={(e) => setRhMin(+e.target.value)}
                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-500 dark:text-zinc-400">สูงสุด</label>
                  <input
                    type="number"
                    value={rhMax}
                    onChange={(e) => setRhMax(+e.target.value)}
                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                  />
                </div>
              </div>
            </div>

            {/* Light */}
            <div>
              <h3 className="text-sm font-medium text-zinc-600 dark:text-zinc-300 mb-3">แสงสว่าง (Lux)</h3>
              <div className="space-y-2">
                <div>
                  <label className="text-xs text-zinc-500 dark:text-zinc-400">ต่ำสุด (ช่วงเปิดไฟ)</label>
                  <input
                    type="number"
                    value={luxMin}
                    onChange={(e) => setLuxMin(+e.target.value)}
                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* LINE Notify */}
          <div className="mt-6 flex items-center gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-800/50">
            <div
              className={`h-3 w-3 rounded-full ${
                lineConnected ? "bg-green-500" : "bg-red-500"
              }`}
            />
            <div>
              <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                LINE Notify
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {lineConnected ? "เชื่อมต่อแล้ว - แจ้งเตือนผ่าน LINE เมื่อมีเหตุการณ์สำคัญ" : "ยังไม่ได้เชื่อมต่อ"}
              </p>
            </div>
            <button className="ml-auto rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-100 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-700 transition-colors">
              {lineConnected ? "ทดสอบ" : "เชื่อมต่อ"}
            </button>
          </div>

          <button className="mt-4 rounded-lg bg-blue-600 px-6 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors">
            บันทึกการตั้งค่า
          </button>
        </div>
      )}

      {/* Alert List */}
      <div className="space-y-3">
        {alerts.map((alert) => (
          <div
            key={alert.id}
            className={`rounded-xl border p-4 transition-colors ${SEVERITY_STYLE[alert.severity]} ${
              !alert.isRead ? "ring-2 ring-offset-1 ring-blue-400/30" : ""
            }`}
          >
            <div className="flex items-start gap-3">
              <span className="text-xl mt-0.5">{SEVERITY_ICON[alert.severity]}</span>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-sm font-semibold text-zinc-800 dark:text-zinc-100">
                    {alert.nodeName}
                  </span>
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">
                    {SEVERITY_LABEL[alert.severity]}
                  </span>
                  {!alert.isRead && (
                    <span className="inline-flex h-2 w-2 rounded-full bg-blue-500" />
                  )}
                </div>
                <p className="text-sm text-zinc-700 dark:text-zinc-300">
                  <strong>{alert.metric}:</strong> {alert.value}{" "}
                  <span className="text-zinc-500 dark:text-zinc-400">
                    (เกณฑ์: {alert.threshold})
                  </span>
                </p>
                <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">{alert.timeAgo}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
