"use client";

import { useState, useMemo } from "react";
import ScatterPlot from "@/components/correlation/ScatterPlot";
import CorrelationMatrix from "@/components/correlation/CorrelationMatrix";

// ─── Mock Data ──────────────────────────────────────
const NODES = ["Node A", "Node B", "Node C"];
const X_OPTIONS = [
  { key: "thi", label: "THI" },
  { key: "temp", label: "อุณหภูมิ (°C)" },
  { key: "rh", label: "ความชื้น (%RH)" },
  { key: "power", label: "พลังงาน (W)" },
  { key: "lux", label: "แสงสว่าง (Lux)" },
];
const Y_OPTIONS = [
  { key: "eggRate", label: "อัตราไข่ (%)" },
  { key: "brokenRate", label: "ไข่แตก (%)" },
  { key: "deathRate", label: "อัตราตาย (%)" },
];
const PERIODS = ["7 วัน", "14 วัน", "30 วัน", "90 วัน"];

function generateMockScatter(n: number) {
  return Array.from({ length: n }, (_, i) => {
    const node = NODES[i % 3];
    const thi = +(72 + Math.random() * 14).toFixed(1);
    const temp = +(26 + Math.random() * 8).toFixed(1);
    const rh = +(55 + Math.random() * 30).toFixed(1);
    const power = +(80 + Math.random() * 120).toFixed(1);
    const lux = +(100 + Math.random() * 200).toFixed(0);
    const eggRate = +(85 - (thi - 74) * 1.2 + Math.random() * 8).toFixed(1);
    const brokenRate = +(1 + (thi - 74) * 0.15 + Math.random() * 1.5).toFixed(2);
    const deathRate = +(0.1 + (thi > 80 ? (thi - 80) * 0.05 : 0) + Math.random() * 0.3).toFixed(3);
    return { node, thi, temp, rh, power, lux: +lux, eggRate, brokenRate, deathRate };
  });
}

const mockRaw = generateMockScatter(60);

const MATRIX_DATA: Record<string, Record<string, number>> = {
  THI: { THI: 1.0, Temp: 0.89, RH: 0.45, Power: 0.32, "อัตราไข่": -0.72, "ไข่แตก": 0.58, "อัตราตาย": 0.41 },
  Temp: { THI: 0.89, Temp: 1.0, RH: 0.21, Power: 0.28, "อัตราไข่": -0.65, "ไข่แตก": 0.48, "อัตราตาย": 0.35 },
  RH: { THI: 0.45, Temp: 0.21, RH: 1.0, Power: 0.15, "อัตราไข่": -0.31, "ไข่แตก": 0.22, "อัตราตาย": 0.18 },
  Power: { THI: 0.32, Temp: 0.28, RH: 0.15, Power: 1.0, "อัตราไข่": -0.12, "ไข่แตก": 0.08, "อัตราตาย": 0.05 },
  "อัตราไข่": { THI: -0.72, Temp: -0.65, RH: -0.31, Power: -0.12, "อัตราไข่": 1.0, "ไข่แตก": -0.55, "อัตราตาย": -0.38 },
  "ไข่แตก": { THI: 0.58, Temp: 0.48, RH: 0.22, Power: 0.08, "อัตราไข่": -0.55, "ไข่แตก": 1.0, "อัตราตาย": 0.44 },
  "อัตราตาย": { THI: 0.41, Temp: 0.35, RH: 0.18, Power: 0.05, "อัตราไข่": -0.38, "ไข่แตก": 0.44, "อัตราตาย": 1.0 },
};

function simpleRegression(points: { x: number; y: number }[]) {
  const n = points.length;
  if (n < 3) return { r: 0, p: 1, slope: 0, intercept: 0, n };
  const sumX = points.reduce((a, p) => a + p.x, 0);
  const sumY = points.reduce((a, p) => a + p.y, 0);
  const sumXY = points.reduce((a, p) => a + p.x * p.y, 0);
  const sumX2 = points.reduce((a, p) => a + p.x * p.x, 0);
  const sumY2 = points.reduce((a, p) => a + p.y * p.y, 0);
  const num = n * sumXY - sumX * sumY;
  const den = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
  const r = den === 0 ? 0 : num / den;
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  const t = Math.abs(r) * Math.sqrt((n - 2) / (1 - r * r + 0.0001));
  const p = Math.max(0.0001, Math.min(1, 2 * Math.exp(-0.717 * t - 0.416 * t * t / n)));
  return { r: +r.toFixed(3), p: +p.toFixed(4), slope: +slope.toFixed(4), intercept: +intercept.toFixed(2), n };
}

function mean(arr: number[]) { return arr.reduce((a, b) => a + b, 0) / arr.length; }
function stddev(arr: number[]) {
  const m = mean(arr);
  return Math.sqrt(arr.reduce((a, v) => a + (v - m) ** 2, 0) / (arr.length - 1));
}

export default function CorrelationPage() {
  const [xAxis, setXAxis] = useState("thi");
  const [yAxis, setYAxis] = useState("eggRate");
  const [selectedNodes, setSelectedNodes] = useState<string[]>(NODES);
  const [period, setPeriod] = useState("30 วัน");
  const [timeLag, setTimeLag] = useState(0);

  const filtered = useMemo(
    () => mockRaw.filter((d) => selectedNodes.includes(d.node)),
    [selectedNodes]
  );

  const scatterData = useMemo(
    () =>
      filtered.map((d) => ({
        x: d[xAxis as keyof typeof d] as number,
        y: d[yAxis as keyof typeof d] as number,
        node: d.node,
      })),
    [filtered, xAxis, yAxis]
  );

  const stats = useMemo(() => simpleRegression(scatterData), [scatterData]);

  const xValues = scatterData.map((d) => d.x);
  const yValues = scatterData.map((d) => d.y);

  const xLabel = X_OPTIONS.find((o) => o.key === xAxis)?.label || xAxis;
  const yLabel = Y_OPTIONS.find((o) => o.key === yAxis)?.label || yAxis;

  function toggleNode(node: string) {
    setSelectedNodes((prev) =>
      prev.includes(node) ? prev.filter((n) => n !== node) : [...prev, node]
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 p-4 sm:p-6 lg:p-8">
      <h1 className="text-2xl font-bold text-zinc-800 dark:text-zinc-100 mb-6">
        วิเคราะห์ความสัมพันธ์
      </h1>

      {/* Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <div>
          <label className="block text-sm text-zinc-500 dark:text-zinc-400 mb-1">แกน X</label>
          <select
            value={xAxis}
            onChange={(e) => setXAxis(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            {X_OPTIONS.map((o) => (
              <option key={o.key} value={o.key}>{o.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm text-zinc-500 dark:text-zinc-400 mb-1">แกน Y</label>
          <select
            value={yAxis}
            onChange={(e) => setYAxis(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            {Y_OPTIONS.map((o) => (
              <option key={o.key} value={o.key}>{o.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm text-zinc-500 dark:text-zinc-400 mb-1">Node</label>
          <div className="flex flex-wrap gap-2">
            {NODES.map((node) => (
              <button
                key={node}
                onClick={() => toggleNode(node)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  selectedNodes.includes(node)
                    ? "bg-blue-600 text-white"
                    : "bg-zinc-200 text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300"
                }`}
              >
                {node}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-sm text-zinc-500 dark:text-zinc-400 mb-1">ช่วงเวลา</label>
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            {PERIODS.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm text-zinc-500 dark:text-zinc-400 mb-1">Time Lag</label>
          <div className="flex gap-1">
            {[0, 1, 2, 3].map((lag) => (
              <button
                key={lag}
                onClick={() => setTimeLag(lag)}
                className={`flex-1 rounded-lg py-2 text-xs font-medium transition-colors ${
                  timeLag === lag
                    ? "bg-blue-600 text-white"
                    : "bg-zinc-200 text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300"
                }`}
              >
                {lag} วัน
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Scatter Plot */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 mb-6">
        <h2 className="text-lg font-semibold text-zinc-700 dark:text-zinc-200 mb-2">
          {xLabel} vs {yLabel}
          {timeLag > 0 && <span className="text-sm font-normal text-zinc-400 ml-2">(lag {timeLag} วัน)</span>}
        </h2>
        <ScatterPlot
          data={scatterData}
          xLabel={xLabel}
          yLabel={yLabel}
          regression={{ slope: stats.slope, intercept: stats.intercept }}
        />
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-6">
        {[
          { label: "r (สหสัมพันธ์)", value: stats.r.toFixed(3) },
          { label: "p-value", value: stats.p < 0.001 ? "< 0.001" : stats.p.toFixed(4) },
          { label: "n (จำนวนข้อมูล)", value: stats.n.toString() },
          { label: "สมการถดถอย", value: `y = ${stats.slope}x + ${stats.intercept}` },
          { label: "R\u00B2", value: (stats.r * stats.r).toFixed(3) },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <p className="text-xs text-zinc-500 dark:text-zinc-400">{item.label}</p>
            <p className="mt-1 text-lg font-bold text-zinc-800 dark:text-zinc-100 font-mono">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {/* Correlation Matrix */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 mb-6">
        <h2 className="text-lg font-semibold text-zinc-700 dark:text-zinc-200 mb-4">
          Correlation Matrix (Heatmap)
        </h2>
        <CorrelationMatrix matrix={MATRIX_DATA} />
      </div>

      {/* Summary Statistics */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 mb-6">
        <h2 className="text-lg font-semibold text-zinc-700 dark:text-zinc-200 mb-4">
          สถิติเชิงพรรณนา
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-700">
                <th className="text-left py-3 px-4 font-semibold text-zinc-600 dark:text-zinc-300">ตัวแปร</th>
                <th className="text-right py-3 px-4 font-semibold text-zinc-600 dark:text-zinc-300">Mean</th>
                <th className="text-right py-3 px-4 font-semibold text-zinc-600 dark:text-zinc-300">SD</th>
                <th className="text-right py-3 px-4 font-semibold text-zinc-600 dark:text-zinc-300">Min</th>
                <th className="text-right py-3 px-4 font-semibold text-zinc-600 dark:text-zinc-300">Max</th>
                <th className="text-right py-3 px-4 font-semibold text-zinc-600 dark:text-zinc-300">n</th>
              </tr>
            </thead>
            <tbody>
              {[
                { label: xLabel, values: xValues },
                { label: yLabel, values: yValues },
              ].map((row) => (
                <tr key={row.label} className="border-b border-zinc-100 dark:border-zinc-800">
                  <td className="py-3 px-4 font-medium text-zinc-700 dark:text-zinc-300">{row.label}</td>
                  <td className="py-3 px-4 text-right text-zinc-600 dark:text-zinc-400">{mean(row.values).toFixed(2)}</td>
                  <td className="py-3 px-4 text-right text-zinc-600 dark:text-zinc-400">{stddev(row.values).toFixed(2)}</td>
                  <td className="py-3 px-4 text-right text-zinc-600 dark:text-zinc-400">{Math.min(...row.values).toFixed(2)}</td>
                  <td className="py-3 px-4 text-right text-zinc-600 dark:text-zinc-400">{Math.max(...row.values).toFixed(2)}</td>
                  <td className="py-3 px-4 text-right text-zinc-600 dark:text-zinc-400">{row.values.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950/30">
        <p className="text-sm text-amber-800 dark:text-amber-300">
          <strong>หมายเหตุ:</strong> ความสัมพันธ์ทางสถิติ (Correlation) ไม่ได้หมายความว่าเป็นสาเหตุ (Causation)
          ผลการวิเคราะห์นี้เป็นเพียงแนวโน้มเบื้องต้น ควรพิจารณาร่วมกับปัจจัยอื่นๆ เช่น อายุไก่ สายพันธุ์
          โปรแกรมอาหาร และสภาพแวดล้อมอื่นๆ ก่อนสรุปผล
        </p>
      </div>
    </div>
  );
}
