"use client";

// ─── Mock Data ──────────────────────────────────────
const QUALITY_DATA = [
  {
    nodeId: 1,
    nodeName: "Node A (โรงเรือน 1)",
    uptimePercent: 97.3,
    missingPercent: 2.7,
    collectionStart: "2026-01-15",
    collectionEnd: "2026-04-02",
    totalRecords: 6_482_190,
    collectionDays: 78,
  },
  {
    nodeId: 2,
    nodeName: "Node B (โรงเรือน 2)",
    uptimePercent: 88.1,
    missingPercent: 11.9,
    collectionStart: "2026-01-15",
    collectionEnd: "2026-04-02",
    totalRecords: 5_870_430,
    collectionDays: 78,
  },
  {
    nodeId: 3,
    nodeName: "Node C (โรงเรือน 3)",
    uptimePercent: 94.6,
    missingPercent: 5.4,
    collectionStart: "2026-02-01",
    collectionEnd: "2026-04-02",
    totalRecords: 4_910_220,
    collectionDays: 61,
  },
];

const PRODUCTION_COMPLETENESS = [
  { nodeId: 1, nodeName: "Node A (โรงเรือน 1)", filledDays: 72, totalDays: 78, percent: 92.3 },
  { nodeId: 2, nodeName: "Node B (โรงเรือน 2)", filledDays: 65, totalDays: 78, percent: 83.3 },
  { nodeId: 3, nodeName: "Node C (โรงเรือน 3)", filledDays: 58, totalDays: 61, percent: 95.1 },
];

export default function DataQualityPage() {
  const warnings = QUALITY_DATA.filter((d) => d.missingPercent > 10);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 p-4 sm:p-6 lg:p-8">
      <h1 className="text-2xl font-bold text-zinc-800 dark:text-zinc-100 mb-6">
        คุณภาพข้อมูล (Data Quality)
      </h1>

      {/* Warnings */}
      {warnings.length > 0 && (
        <div className="mb-6 space-y-2">
          {warnings.map((w) => (
            <div
              key={w.nodeId}
              className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-950/30"
            >
              <span className="text-2xl">&#9888;</span>
              <p className="text-sm text-red-700 dark:text-red-300">
                <strong>{w.nodeName}</strong> มีข้อมูลขาดหาย {w.missingPercent.toFixed(1)}% (มากกว่า 10%)
                กรุณาตรวจสอบการเชื่อมต่อ sensor
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Sensor Data Quality Table */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 mb-6">
        <h2 className="text-lg font-semibold text-zinc-700 dark:text-zinc-200 mb-4">
          สถานะข้อมูล Sensor
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-700">
                <th className="text-left py-3 px-4 font-semibold text-zinc-600 dark:text-zinc-300">Node</th>
                <th className="text-right py-3 px-4 font-semibold text-zinc-600 dark:text-zinc-300">Uptime %</th>
                <th className="text-right py-3 px-4 font-semibold text-zinc-600 dark:text-zinc-300">Missing %</th>
                <th className="text-left py-3 px-4 font-semibold text-zinc-600 dark:text-zinc-300">ช่วงเก็บข้อมูล</th>
                <th className="text-right py-3 px-4 font-semibold text-zinc-600 dark:text-zinc-300">จำนวนวัน</th>
                <th className="text-right py-3 px-4 font-semibold text-zinc-600 dark:text-zinc-300">Records</th>
              </tr>
            </thead>
            <tbody>
              {QUALITY_DATA.map((row) => (
                <tr
                  key={row.nodeId}
                  className="border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                >
                  <td className="py-3 px-4 font-medium text-zinc-700 dark:text-zinc-300">
                    {row.nodeName}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        row.uptimePercent >= 95
                          ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300"
                          : row.uptimePercent >= 90
                          ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300"
                          : "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300"
                      }`}
                    >
                      {row.uptimePercent.toFixed(1)}%
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <span
                      className={`font-medium ${
                        row.missingPercent > 10
                          ? "text-red-600 dark:text-red-400"
                          : "text-zinc-600 dark:text-zinc-400"
                      }`}
                    >
                      {row.missingPercent.toFixed(1)}%
                    </span>
                  </td>
                  <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400">
                    {row.collectionStart} ~ {row.collectionEnd}
                  </td>
                  <td className="py-3 px-4 text-right text-zinc-600 dark:text-zinc-400">
                    {row.collectionDays} วัน
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-zinc-600 dark:text-zinc-400">
                    {row.totalRecords.toLocaleString("th-TH")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Production Completeness */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-lg font-semibold text-zinc-700 dark:text-zinc-200 mb-4">
          ความครบถ้วนข้อมูลผลผลิต
        </h2>
        <div className="space-y-4">
          {PRODUCTION_COMPLETENESS.map((row) => (
            <div key={row.nodeId}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  {row.nodeName}
                </span>
                <span className="text-sm text-zinc-500 dark:text-zinc-400">
                  กรอกครบ {row.filledDays}/{row.totalDays} วัน ({row.percent.toFixed(1)}%)
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
                <div
                  className={`h-full rounded-full transition-all ${
                    row.percent >= 90
                      ? "bg-green-500"
                      : row.percent >= 75
                      ? "bg-yellow-500"
                      : "bg-red-500"
                  }`}
                  style={{ width: `${row.percent}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
