import Link from "next/link";
import FarmDashboardClient from "./FarmDashboardClient";

// ─── Mock Node Profiles ─────────────────────────────
const NODES: Record<string, {
  name: string; isOnline: boolean; location: string;
  birds: number; breed: string; ageWeeks: number; areaM2: number;
  ventilation: string; lightProgram: string;
}> = {
  "1": { name: "โรงเรือน A", isOnline: true, location: "ทิศเหนือ", birds: 500, breed: "Hy-Line Brown", ageWeeks: 28, areaM2: 120, ventilation: "พัดลม 4 ตัว + cooling pad", lightProgram: "16L:8D" },
  "2": { name: "โรงเรือน B", isOnline: true, location: "ทิศตะวันออก", birds: 400, breed: "Hy-Line Brown", ageWeeks: 32, areaM2: 100, ventilation: "พัดลม 3 ตัว", lightProgram: "16L:8D" },
  "3": { name: "โรงเรือน C", isOnline: true, location: "กลาง", birds: 600, breed: "ISA Brown", ageWeeks: 24, areaM2: 150, ventilation: "พัดลม 6 ตัว + cooling pad", lightProgram: "16L:8D" },
  "4": { name: "โรงเรือน D", isOnline: false, location: "ทิศใต้", birds: 350, breed: "Lohmann Brown", ageWeeks: 36, areaM2: 80, ventilation: "พัดลม 2 ตัว", lightProgram: "16L:8D" },
  "5": { name: "โรงเรือน E", isOnline: true, location: "ทิศตะวันตก", birds: 450, breed: "ISA Brown", ageWeeks: 20, areaM2: 110, ventilation: "พัดลม 4 ตัว", lightProgram: "16L:8D" },
};

export default async function NodeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const node = NODES[id] ?? { name: `โรงเรือน #${id}`, isOnline: false, location: "-", birds: 0, breed: "-", ageWeeks: 0, areaM2: 0, ventilation: "-", lightProgram: "16L:8D" };

  return (
    <div className="space-y-4 pb-24 lg:pb-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-600 active:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 truncate">{node.name}</h1>
          <p className="text-xs text-zinc-400">{node.location} · {node.breed} · อายุ {node.ageWeeks} สัปดาห์</p>
        </div>
        <span className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${node.isOnline ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400" : "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400"}`}>
          <span className={`h-2 w-2 rounded-full ${node.isOnline ? "bg-emerald-500" : "bg-red-500"}`} />
          {node.isOnline ? "Online" : "Offline"}
        </span>
      </div>

      <FarmDashboardClient
        nodeId={parseInt(id)}
        nodeName={node.name}
        birds={node.birds}
        areaM2={node.areaM2}
        ventilation={node.ventilation}
        lightProgram={node.lightProgram}
      />
    </div>
  );
}
