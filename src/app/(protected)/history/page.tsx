"use client";

import { useState } from "react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

// ─── Mock Data ──────────────────────────────────────
const NODES = ["Node A (โรงเรือน 1)", "Node B (โรงเรือน 2)", "Node C (โรงเรือน 3)"];

function generateDailyData(days: number) {
  const data = [];
  const base = new Date("2026-03-15");
  for (let i = 0; i < days; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    data.push({
      date: d.toISOString().slice(0, 10),
      label: `${d.getDate()}/${d.getMonth() + 1}`,
      energyA: +(12 + Math.random() * 6).toFixed(2),
      energyB: +(10 + Math.random() * 5).toFixed(2),
      energyC: +(14 + Math.random() * 4).toFixed(2),
      tempA: +(28 + Math.random() * 5).toFixed(1),
      tempB: +(27 + Math.random() * 6).toFixed(1),
      tempC: +(29 + Math.random() * 4).toFixed(1),
      humidityA: +(60 + Math.random() * 20).toFixed(1),
      humidityB: +(58 + Math.random() * 22).toFixed(1),
      humidityC: +(62 + Math.random() * 18).toFixed(1),
      luxA: +(150 + Math.random() * 100).toFixed(0),
      luxB: +(140 + Math.random() * 110).toFixed(0),
      luxC: +(160 + Math.random() * 90).toFixed(0),
      thiA: +(74 + Math.random() * 10).toFixed(1),
      thiB: +(73 + Math.random() * 11).toFixed(1),
      thiC: +(75 + Math.random() * 9).toFixed(1),
      eggsA: Math.round(800 + Math.random() * 200),
      eggsB: Math.round(750 + Math.random() * 250),
      eggsC: Math.round(850 + Math.random() * 150),
      costA: +(45 + Math.random() * 20).toFixed(2),
      costB: +(38 + Math.random() * 18).toFixed(2),
      costC: +(50 + Math.random() * 15).toFixed(2),
    });
  }
  return data;
}

const mockData = generateDailyData(14);

type TabKey = "energy" | "temperature" | "humidity" | "light" | "thi" | "production" | "cost";

const TABS: { key: TabKey; label: string }[] = [
  { key: "energy", label: "พลังงาน (kWh)" },
  { key: "temperature", label: "อุณหภูมิ (°C)" },
  { key: "humidity", label: "ความชื้น (%RH)" },
  { key: "light", label: "แสงสว่าง (Lux)" },
  { key: "thi", label: "THI" },
  { key: "production", label: "ผลผลิต (ฟอง)" },
  { key: "cost", label: "ค่าไฟฟ้า (บาท)" },
];

const FIELD_MAP: Record<TabKey, { a: string; b: string; c: string; unit: string }> = {
  energy: { a: "energyA", b: "energyB", c: "energyC", unit: "kWh" },
  temperature: { a: "tempA", b: "tempB", c: "tempC", unit: "°C" },
  humidity: { a: "humidityA", b: "humidityB", c: "humidityC", unit: "%RH" },
  light: { a: "luxA", b: "luxB", c: "luxC", unit: "Lux" },
  thi: { a: "thiA", b: "thiB", c: "thiC", unit: "THI" },
  production: { a: "eggsA", b: "eggsB", c: "eggsC", unit: "ฟอง" },
  cost: { a: "costA", b: "costB", c: "costC", unit: "บาท" },
};

const COLORS = ["#3b82f6", "#f59e0b", "#10b981"];

function computeStats(data: Record<string, unknown>[], field: string) {
  const values = data.map((d) => Number(d[field]));
  const sum = values.reduce((a, b) => a + b, 0);
  return {
    avg: +(sum / values.length).toFixed(2),
    min: +Math.min(...values).toFixed(2),
    max: +Math.max(...values).toFixed(2),
    total: +sum.toFixed(2),
  };
}

export default function HistoryPage() {
  const [activeTab, setActiveTab] = useState<TabKey>("energy");
  const [dateFrom, setDateFrom] = useState("2026-03-15");
  const [dateTo, setDateTo] = useState("2026-03-28");

  const fields = FIELD_MAP[activeTab];
  const isBarChart = activeTab === "energy" || activeTab === "production" || activeTab === "cost";

  const filteredData = mockData.filter(
    (d) => d.date >= dateFrom && d.date <= dateTo
  );

  const statsA = computeStats(filteredData, fields.a);
  const statsB = computeStats(filteredData, fields.b);
  const statsC = computeStats(filteredData, fields.c);

  function handleExport(format: "csv" | "pdf") {
    if (format === "csv") {
      const header = ["วันที่", ...NODES].join(",");
      const rows = filteredData.map(
        (d) => `${d.date},${d[fields.a as keyof typeof d]},${d[fields.b as keyof typeof d]},${d[fields.c as keyof typeof d]}`
      );
      const csv = [header, ...rows].join("\n");
      const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `history_${activeTab}_${dateFrom}_${dateTo}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } else {
      alert("PDF export: จะเชื่อมต่อกับ backend ในเวอร์ชันถัดไป");
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 p-4 sm:p-6 lg:p-8">
      <h1 className="text-2xl font-bold text-zinc-800 dark:text-zinc-100 mb-6">
        ประวัติและวิเคราะห์ข้อมูล
      </h1>

      {/* Date Range */}
      <div className="flex flex-wrap gap-4 items-end mb-6">
        <div>
          <label className="block text-sm text-zinc-500 dark:text-zinc-400 mb-1">
            จากวันที่
          </label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          />
        </div>
        <div>
          <label className="block text-sm text-zinc-500 dark:text-zinc-400 mb-1">
            ถึงวันที่
          </label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          />
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => handleExport("csv")}
            className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 transition-colors"
          >
            Export CSV
          </button>
          <button
            onClick={() => handleExport("pdf")}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 transition-colors"
          >
            Export PDF
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 mb-6 border-b border-zinc-200 dark:border-zinc-800">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-3 py-2 text-sm font-medium rounded-t-lg transition-colors ${
              activeTab === tab.key
                ? "bg-white dark:bg-zinc-900 text-blue-600 dark:text-blue-400 border border-b-0 border-zinc-200 dark:border-zinc-700"
                : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Chart */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 mb-6">
        <h2 className="text-lg font-semibold text-zinc-700 dark:text-zinc-200 mb-4">
          {TABS.find((t) => t.key === activeTab)?.label} รายวัน
        </h2>
        <ResponsiveContainer width="100%" height={350}>
          {isBarChart ? (
            <BarChart data={filteredData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey={fields.a} name={NODES[0]} fill={COLORS[0]} radius={[4, 4, 0, 0]} />
              <Bar dataKey={fields.b} name={NODES[1]} fill={COLORS[1]} radius={[4, 4, 0, 0]} />
              <Bar dataKey={fields.c} name={NODES[2]} fill={COLORS[2]} radius={[4, 4, 0, 0]} />
            </BarChart>
          ) : (
            <LineChart data={filteredData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey={fields.a} name={NODES[0]} stroke={COLORS[0]} strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey={fields.b} name={NODES[1]} stroke={COLORS[1]} strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey={fields.c} name={NODES[2]} stroke={COLORS[2]} strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Comparison Table */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-lg font-semibold text-zinc-700 dark:text-zinc-200 mb-4">
          ตารางเปรียบเทียบ ({fields.unit})
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-700">
                <th className="text-left py-3 px-4 font-semibold text-zinc-600 dark:text-zinc-300">Node</th>
                <th className="text-right py-3 px-4 font-semibold text-zinc-600 dark:text-zinc-300">เฉลี่ย</th>
                <th className="text-right py-3 px-4 font-semibold text-zinc-600 dark:text-zinc-300">ต่ำสุด</th>
                <th className="text-right py-3 px-4 font-semibold text-zinc-600 dark:text-zinc-300">สูงสุด</th>
                <th className="text-right py-3 px-4 font-semibold text-zinc-600 dark:text-zinc-300">รวม</th>
              </tr>
            </thead>
            <tbody>
              {[
                { name: NODES[0], stats: statsA },
                { name: NODES[1], stats: statsB },
                { name: NODES[2], stats: statsC },
              ].map((row) => (
                <tr
                  key={row.name}
                  className="border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                >
                  <td className="py-3 px-4 text-zinc-700 dark:text-zinc-300 font-medium">{row.name}</td>
                  <td className="py-3 px-4 text-right text-zinc-600 dark:text-zinc-400">{row.stats.avg.toLocaleString("th-TH")}</td>
                  <td className="py-3 px-4 text-right text-blue-600 dark:text-blue-400">{row.stats.min.toLocaleString("th-TH")}</td>
                  <td className="py-3 px-4 text-right text-red-600 dark:text-red-400">{row.stats.max.toLocaleString("th-TH")}</td>
                  <td className="py-3 px-4 text-right font-semibold text-zinc-700 dark:text-zinc-200">{row.stats.total.toLocaleString("th-TH")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
