"use client";

import { useState, useMemo } from "react";
import type { NodeInfo } from "@/types";

interface ProductionFormProps {
  nodes: Pick<NodeInfo, "id" | "nodeName">[];
}

export default function ProductionForm({ nodes }: ProductionFormProps) {
  const today = new Date().toISOString().slice(0, 10);

  const [nodeId, setNodeId] = useState<number>(nodes[0]?.id ?? 0);
  const [recordDate, setRecordDate] = useState(today);
  const [totalBirds, setTotalBirds] = useState<number | "">("");
  const [eggsCollected, setEggsCollected] = useState<number | "">("");
  const [brokenEggs, setBrokenEggs] = useState<number | "">(0);
  const [deadBirds, setDeadBirds] = useState<number | "">(0);
  const [feedKg, setFeedKg] = useState<number | "">("");
  const [waterLiters, setWaterLiters] = useState<number | "">("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const productionRate = useMemo(() => {
    if (!totalBirds || !eggsCollected || totalBirds === 0) return null;
    return ((Number(eggsCollected) / Number(totalBirds)) * 100).toFixed(1);
  }, [totalBirds, eggsCollected]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    // TODO: POST to API
    await new Promise((r) => setTimeout(r, 600));
    alert("บันทึกสำเร็จ");
    setSubmitting(false);
  };

  const inputClass =
    "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100";
  const labelClass =
    "block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1";

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl bg-white p-5 shadow dark:bg-zinc-900"
    >
      {/* Node selector */}
      <div>
        <label className={labelClass}>โรงเรือน</label>
        <select
          value={nodeId}
          onChange={(e) => setNodeId(Number(e.target.value))}
          className={inputClass}
        >
          {nodes.map((n) => (
            <option key={n.id} value={n.id}>
              {n.nodeName}
            </option>
          ))}
        </select>
      </div>

      {/* Date */}
      <div>
        <label className={labelClass}>วันที่</label>
        <input
          type="date"
          value={recordDate}
          onChange={(e) => setRecordDate(e.target.value)}
          className={inputClass}
        />
      </div>

      {/* Birds & Eggs row */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>จำนวนไก่ทั้งหมด</label>
          <input
            type="number"
            min={0}
            value={totalBirds}
            onChange={(e) =>
              setTotalBirds(e.target.value ? Number(e.target.value) : "")
            }
            className={inputClass}
            placeholder="ตัว"
          />
        </div>
        <div>
          <label className={labelClass}>ไข่ที่เก็บได้</label>
          <input
            type="number"
            min={0}
            value={eggsCollected}
            onChange={(e) =>
              setEggsCollected(e.target.value ? Number(e.target.value) : "")
            }
            className={inputClass}
            placeholder="ฟอง"
          />
        </div>
      </div>

      {/* Production rate display */}
      {productionRate !== null && (
        <div className="rounded-lg bg-green-50 px-3 py-2 text-center text-sm font-semibold text-green-700 dark:bg-green-900/30 dark:text-green-400">
          อัตราการไข่: {productionRate}%
        </div>
      )}

      {/* Broken & Dead row */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>ไข่แตก/ผิดปกติ</label>
          <input
            type="number"
            min={0}
            value={brokenEggs}
            onChange={(e) =>
              setBrokenEggs(e.target.value ? Number(e.target.value) : "")
            }
            className={inputClass}
            placeholder="ฟอง"
          />
        </div>
        <div>
          <label className={labelClass}>ไก่ตาย</label>
          <input
            type="number"
            min={0}
            value={deadBirds}
            onChange={(e) =>
              setDeadBirds(e.target.value ? Number(e.target.value) : "")
            }
            className={inputClass}
            placeholder="ตัว"
          />
        </div>
      </div>

      {/* Feed & Water row */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>อาหาร (กก.)</label>
          <input
            type="number"
            min={0}
            step={0.1}
            value={feedKg}
            onChange={(e) =>
              setFeedKg(e.target.value ? Number(e.target.value) : "")
            }
            className={inputClass}
            placeholder="กก."
          />
        </div>
        <div>
          <label className={labelClass}>น้ำ (ลิตร)</label>
          <input
            type="number"
            min={0}
            step={0.1}
            value={waterLiters}
            onChange={(e) =>
              setWaterLiters(e.target.value ? Number(e.target.value) : "")
            }
            className={inputClass}
            placeholder="ลิตร"
          />
        </div>
      </div>

      {/* Notes */}
      <div>
        <label className={labelClass}>หมายเหตุ</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          className={inputClass}
          placeholder="บันทึกเพิ่มเติม..."
        />
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={submitting || !totalBirds || !eggsCollected}
        className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
      >
        {submitting ? "กำลังบันทึก..." : "บันทึก"}
      </button>
    </form>
  );
}
