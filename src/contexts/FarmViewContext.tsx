"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

// ─── Types ──────────────────────────────────────────
export interface FarmOwner {
  id: number;
  name: string;
  farmName: string;
  location: string;
  nodeIds: number[];        // node IDs ที่เจ้าของรายนี้มี
  nodeCount: number;
  nodesOnline: number;
  totalBirds: number;
  todayEggs: number;
  todayRate: number;
  todayKwh: number;
  avatarColor: string;
}

// ─── Mockup Farm Owners ────────────────────────────
export const MOCK_OWNERS: FarmOwner[] = [
  {
    id: 1, name: "สมชาย ฟาร์มสุข", farmName: "สมชายฟาร์ม",
    location: "อ.เมือง จ.นครราชสีมา",
    nodeIds: [1, 2, 5],   // โรงเรือน A1, A2, C1
    nodeCount: 3, nodesOnline: 3,
    totalBirds: 9200, todayEggs: 8410, todayRate: 91.4, todayKwh: 45.3,
    avatarColor: "bg-blue-500",
  },
  {
    id: 2, name: "วิไล ไก่ทอง", farmName: "วิไลฟาร์มไข่",
    location: "อ.ปากช่อง จ.นครราชสีมา",
    nodeIds: [3, 4],       // โรงเรือน B1, B2
    nodeCount: 2, nodesOnline: 1,
    totalBirds: 6100, todayEggs: 4880, todayRate: 80.0, todayKwh: 28.6,
    avatarColor: "bg-amber-500",
  },
  {
    id: 3, name: "ประเสริฐ ฟาร์มดี", farmName: "ประเสริฐฟาร์ม",
    location: "อ.โชคชัย จ.นครราชสีมา",
    nodeIds: [1, 2, 3, 4, 5],  // ทุกโรงเรือน (ฟาร์มใหญ่)
    nodeCount: 5, nodesOnline: 5,
    totalBirds: 15500, todayEggs: 14260, todayRate: 92.0, todayKwh: 78.1,
    avatarColor: "bg-emerald-500",
  },
  {
    id: 4, name: "สุดา ไข่สด", farmName: "สุดาฟาร์ม",
    location: "อ.พิมาย จ.นครราชสีมา",
    nodeIds: [4],           // โรงเรือน B2 เท่านั้น
    nodeCount: 1, nodesOnline: 0,
    totalBirds: 3200, todayEggs: 0, todayRate: 0, todayKwh: 0,
    avatarColor: "bg-pink-500",
  },
];

// ─── Context ────────────────────────────────────────
interface FarmViewState {
  viewingAs: FarmOwner | null;
  setViewingAs: (owner: FarmOwner | null) => void;
  isImpersonating: boolean;
  /** ถ้า impersonate อยู่ return node IDs ของเจ้าของ, ถ้าไม่ return null (เห็นทั้งหมด) */
  visibleNodeIds: number[] | null;
}

const FarmViewContext = createContext<FarmViewState>({
  viewingAs: null,
  setViewingAs: () => {},
  isImpersonating: false,
  visibleNodeIds: null,
});

export function FarmViewProvider({ children }: { children: ReactNode }) {
  const [viewingAs, setViewingAs] = useState<FarmOwner | null>(null);

  return (
    <FarmViewContext.Provider
      value={{
        viewingAs,
        setViewingAs,
        isImpersonating: viewingAs !== null,
        visibleNodeIds: viewingAs?.nodeIds ?? null,
      }}
    >
      {children}
    </FarmViewContext.Provider>
  );
}

export function useFarmView() {
  return useContext(FarmViewContext);
}
