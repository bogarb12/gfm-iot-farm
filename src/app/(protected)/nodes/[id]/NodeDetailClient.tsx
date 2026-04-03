"use client";

import GaugeWidget from "@/components/node/GaugeWidget";
import TimeSeriesChart from "@/components/node/TimeSeriesChart";

interface NodeDetailClientProps {
  currentPower: number;
  currentTemp: number;
  currentHumidity: number;
  currentLux: number;
  powerData: Record<string, unknown>[];
  envData: Record<string, unknown>[];
  lightData: Record<string, unknown>[];
}

export default function NodeDetailClient({
  currentPower,
  currentTemp,
  currentHumidity,
  currentLux,
  powerData,
  envData,
  lightData,
}: NodeDetailClientProps) {
  return (
    <main className="mx-auto max-w-3xl space-y-5 px-4 py-5">
      {/* Gauge Widgets */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <GaugeWidget
          value={currentPower}
          unit="W"
          label="กำลังไฟฟ้า"
          min={0}
          max={2000}
          thresholds={[
            { value: 0, color: "#22c55e" },
            { value: 800, color: "#eab308" },
            { value: 1400, color: "#ef4444" },
          ]}
        />
        <GaugeWidget
          value={currentTemp}
          unit="°C"
          label="อุณหภูมิ"
          min={15}
          max={45}
          thresholds={[
            { value: 15, color: "#3b82f6" },
            { value: 25, color: "#22c55e" },
            { value: 33, color: "#eab308" },
            { value: 38, color: "#ef4444" },
          ]}
        />
        <GaugeWidget
          value={currentHumidity}
          unit="%RH"
          label="ความชื้น"
          min={0}
          max={100}
          thresholds={[
            { value: 0, color: "#eab308" },
            { value: 40, color: "#22c55e" },
            { value: 80, color: "#3b82f6" },
          ]}
        />
        <GaugeWidget
          value={currentLux}
          unit="Lux"
          label="แสงสว่าง"
          min={0}
          max={1000}
          thresholds={[
            { value: 0, color: "#6b7280" },
            { value: 100, color: "#eab308" },
            { value: 300, color: "#22c55e" },
          ]}
        />
      </section>

      {/* Time Series Charts */}
      <section className="space-y-4">
        <TimeSeriesChart
          data={powerData}
          dataKey="value"
          title="กำลังไฟฟ้า (W)"
          unit="W"
          color="#8b5cf6"
        />
        <TimeSeriesChart
          data={envData}
          dataKey={["temperature", "humidity"]}
          title="อุณหภูมิ & ความชื้น"
          unit=""
          color={["#ef4444", "#3b82f6"]}
        />
        <TimeSeriesChart
          data={lightData}
          dataKey="value"
          title="แสงสว่าง (Lux)"
          unit="Lux"
          color="#f59e0b"
        />
      </section>

      {/* Energy Summary */}
      <section className="rounded-2xl bg-white p-4 shadow dark:bg-zinc-900">
        <h3 className="mb-3 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          สรุปพลังงาน
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-lg bg-violet-50 p-3 text-center dark:bg-violet-900/20">
            <p className="text-2xl font-bold text-violet-700 dark:text-violet-400">
              18.4
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              kWh วันนี้
            </p>
          </div>
          <div className="rounded-lg bg-emerald-50 p-3 text-center dark:bg-emerald-900/20">
            <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">
              98.2%
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Uptime วันนี้
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
