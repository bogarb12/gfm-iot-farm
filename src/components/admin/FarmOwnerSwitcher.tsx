"use client";

import { useState, useRef, useEffect } from "react";
import {
  Eye,
  ChevronDown,
  X,
  Building2,
  ShieldCheck,
  Users,
  Egg,
  Zap,
  MapPin,
  ArrowLeftRight,
} from "lucide-react";
import { useFarmView, MOCK_OWNERS, type FarmOwner } from "@/contexts/FarmViewContext";

export default function FarmOwnerSwitcher() {
  const [open, setOpen] = useState(false);
  const { viewingAs, setViewingAs } = useFarmView();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    if (open) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  function switchToOwner(owner: FarmOwner) {
    setViewingAs(owner);
    setOpen(false);
  }

  function exitView() {
    setViewingAs(null);
  }

  return (
    <div className="relative" ref={ref}>
      {/* Active "Viewing As" Banner — fixed top, z-[100] */}
      {viewingAs && (
        <div className="fixed top-0 left-0 right-0 z-[100] bg-amber-500/80 backdrop-blur-md text-white">
          <div className="flex items-center justify-center gap-3 px-4 py-1.5">
            <Eye size={14} />
            <span className="text-xs font-medium">
              กำลังดูในมุมมอง: <strong>{viewingAs.name}</strong> ({viewingAs.farmName}) — เห็น {viewingAs.nodeIds.length} โรงเรือน
            </span>
            <button
              onClick={exitView}
              className="flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-semibold hover:bg-white/30 transition"
            >
              <X size={10} />
              กลับเป็นแอดมิน
            </button>
          </div>
        </div>
      )}

      {/* Switcher Button */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-medium transition active:scale-95 ${
          viewingAs
            ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
            : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
        }`}
      >
        {viewingAs ? (
          <>
            <Eye size={14} />
            <span className="hidden sm:inline truncate max-w-[120px]">{viewingAs.farmName}</span>
            <span className="sm:hidden">
              <ArrowLeftRight size={14} />
            </span>
          </>
        ) : (
          <>
            <Users size={14} />
            <span className="hidden sm:inline">สวมบทบาท</span>
          </>
        )}
        <ChevronDown size={12} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {/* Dropdown Panel — z-[90] */}
      {open && (
        <div className="absolute right-0 top-full mt-2 z-[90] w-[400px] max-h-[500px] flex flex-col rounded-2xl bg-[var(--surface)] shadow-xl shadow-black/10 dark:shadow-black/40 border border-[var(--border)] overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3 border-b border-[var(--border)]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-emerald-600 dark:text-emerald-400" />
                <h3 className="text-sm font-bold text-[var(--foreground)]">สวมบทบาทเจ้าของฟาร์ม</h3>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-[var(--muted)] transition"
              >
                <X size={14} />
              </button>
            </div>
            <p className="text-[10px] text-[var(--muted)] mt-1">
              ดูข้อมูลในมุมมองของเจ้าของฟาร์มแต่ละราย — เห็นเฉพาะโรงเรือนของตัวเอง
            </p>
          </div>

          {/* Return to Admin */}
          {viewingAs && (
            <button
              onClick={exitView}
              className="flex items-center gap-3 px-4 py-3 border-b border-[var(--border)] bg-emerald-50 dark:bg-emerald-950/20 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 transition"
            >
              <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center">
                <ShieldCheck size={16} className="text-white" />
              </div>
              <div className="flex-1 text-left">
                <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">กลับเป็นแอดมิน</p>
                <p className="text-[10px] text-emerald-600/60 dark:text-emerald-400/60">ดูข้อมูลทุกฟาร์ม ทุกโรงเรือน</p>
              </div>
            </button>
          )}

          {/* Farm Owner List */}
          <div className="flex-1 overflow-y-auto divide-y divide-[var(--border)]">
            {MOCK_OWNERS.map((owner) => {
              const isActive = viewingAs?.id === owner.id;
              return (
                <button
                  key={owner.id}
                  onClick={() => switchToOwner(owner)}
                  className={`w-full text-left px-4 py-3 transition hover:bg-black/[0.02] dark:hover:bg-white/[0.02] ${
                    isActive ? "bg-amber-50 dark:bg-amber-950/20" : ""
                  }`}
                >
                  <div className="flex gap-3">
                    {/* Avatar */}
                    <div className={`shrink-0 w-10 h-10 rounded-xl ${owner.avatarColor} flex items-center justify-center text-white font-bold text-sm`}>
                      {owner.name.charAt(0)}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-xs font-bold text-[var(--foreground)] truncate">
                          {owner.name}
                        </span>
                        {isActive && (
                          <span className="shrink-0 text-[9px] font-semibold text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/30 px-1.5 py-0.5 rounded-full">
                            กำลังดู
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-[var(--muted)] mb-1.5">
                        <MapPin size={9} />
                        <span>{owner.farmName} · {owner.location}</span>
                      </div>

                      {/* Stats Grid */}
                      <div className="grid grid-cols-4 gap-1.5">
                        <MiniStat
                          icon={<Building2 size={9} />}
                          value={`${owner.nodesOnline}/${owner.nodeCount}`}
                          label="โรงเรือน"
                          warn={owner.nodesOnline < owner.nodeCount}
                        />
                        <MiniStat
                          icon={<Egg size={9} />}
                          value={owner.todayEggs > 0 ? owner.todayEggs.toLocaleString() : "—"}
                          label="ไข่วันนี้"
                          warn={false}
                        />
                        <MiniStat
                          icon={<Egg size={9} />}
                          value={owner.todayRate > 0 ? `${owner.todayRate}%` : "—"}
                          label="อัตราไข่"
                          warn={owner.todayRate > 0 && owner.todayRate < 85}
                        />
                        <MiniStat
                          icon={<Zap size={9} />}
                          value={owner.todayKwh > 0 ? `${owner.todayKwh}` : "—"}
                          label="kWh"
                          warn={false}
                        />
                      </div>

                      {/* Node IDs hint */}
                      <p className="text-[9px] text-zinc-400 mt-1">
                        โรงเรือน: {owner.nodeIds.map(id => `#${id}`).join(", ")}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Footer */}
          <div className="px-4 py-2.5 border-t border-[var(--border)] bg-zinc-50/50 dark:bg-zinc-800/30">
            <p className="text-[10px] text-[var(--muted)] text-center">
              เจ้าของฟาร์ม {MOCK_OWNERS.length} ราย · โรงเรือนรวม {MOCK_OWNERS.reduce((s, o) => s + o.nodeCount, 0)} หลัง
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function MiniStat({ icon, value, label, warn }: { icon: React.ReactNode; value: string; label: string; warn: boolean }) {
  return (
    <div className={`rounded-md px-1.5 py-1 text-center ${warn ? "bg-orange-50 dark:bg-orange-950/20" : "bg-zinc-50 dark:bg-zinc-800/40"}`}>
      <div className="flex items-center justify-center text-[var(--muted)] mb-0.5">{icon}</div>
      <p className={`text-[10px] font-bold ${warn ? "text-orange-600 dark:text-orange-400" : "text-[var(--foreground)]"}`}>{value}</p>
      <p className="text-[8px] text-[var(--muted)]">{label}</p>
    </div>
  );
}
