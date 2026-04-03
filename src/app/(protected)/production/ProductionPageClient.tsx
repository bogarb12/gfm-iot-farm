"use client";

import ProductionForm from "@/components/production/ProductionForm";
import ProductionMiniChart from "@/components/production/ProductionMiniChart";

const MOCK_NODES = [
  { id: 1, nodeName: "โรงเรือน A1" },
  { id: 2, nodeName: "โรงเรือน A2" },
  { id: 3, nodeName: "โรงเรือน B1" },
];

const MOCK_7DAY = [
  { date: "27 มี.ค.", productionRate: 82.5, thi: 76.2 },
  { date: "28 มี.ค.", productionRate: 84.1, thi: 77.8 },
  { date: "29 มี.ค.", productionRate: 79.3, thi: 79.5 },
  { date: "30 มี.ค.", productionRate: 81.0, thi: 78.1 },
  { date: "31 มี.ค.", productionRate: 85.2, thi: 75.4 },
  { date: "1 เม.ย.", productionRate: 83.7, thi: 76.9 },
  { date: "2 เม.ย.", productionRate: 86.0, thi: 74.8 },
];

export default function ProductionPageClient() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/80 px-4 py-3 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/80">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
            บันทึกผลผลิตประจำวัน
          </h1>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-5 px-4 py-5">
        <ProductionForm nodes={MOCK_NODES} />
        <ProductionMiniChart data={MOCK_7DAY} />
      </main>
    </div>
  );
}
