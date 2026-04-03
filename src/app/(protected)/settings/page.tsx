"use client";

import { useState } from "react";

// ─── Mock Node Data ─────────────────────────────────
const MOCK_NODES = [
  { id: 1, name: "Node A (โรงเรือน 1)", location: "อาคาร A", active: true },
  { id: 2, name: "Node B (โรงเรือน 2)", location: "อาคาร B", active: true },
  { id: 3, name: "Node C (โรงเรือน 3)", location: "อาคาร C", active: false },
];

export default function SettingsPage() {
  // ─── Tariff State ───────────────────────────────────
  const [tariff, setTariff] = useState({
    tier1: 3.2484,
    tier2: 4.2218,
    tier3: 4.4217,
    serviceCharge: 33.29,
    ftRate: 9.72,
    ftFrom: "2026-01",
    ftTo: "2026-04",
  });

  const [saved, setSaved] = useState(false);

  // ─── Profile State ──────────────────────────────────
  const [farmName, setFarmName] = useState("GFM IoT Farm");
  const [ownerName, setOwnerName] = useState("");
  const [email, setEmail] = useState("");
  const [profileSaved, setProfileSaved] = useState(false);

  const handleSave = () => {
    // TODO: POST to /api/tariffs
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleProfileSave = () => {
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2000);
  };

  const TIERS = [
    { key: "tier1" as const, label: "ขั้น 1-150 หน่วย", range: "1-150 หน่วย" },
    { key: "tier2" as const, label: "ขั้น 151-400 หน่วย", range: "151-400 หน่วย" },
    { key: "tier3" as const, label: "ขั้น 401+ หน่วย", range: "401+ หน่วย" },
  ];

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 p-4 sm:p-6 lg:p-8 space-y-8">
      <h1 className="text-2xl font-bold text-zinc-800 dark:text-zinc-100">
        ตั้งค่าระบบ
      </h1>

      {/* ═══ Tariff Management ═══ */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-lg font-semibold text-zinc-700 dark:text-zinc-200 mb-1">
          อัตราค่าไฟฟ้า PEA ประเภท 2 (กิจการขนาดเล็ก แรงดันต่ำ)
        </h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-6">
          อ้างอิง: การไฟฟ้าส่วนภูมิภาค (PEA) + ค่า Ft จาก กกพ. (ERC) งวด {tariff.ftFrom} ถึง {tariff.ftTo}
        </p>

        {/* Tier Inputs */}
        <div className="space-y-3 mb-6">
          {TIERS.map((tier) => (
            <div
              key={tier.key}
              className="flex flex-wrap items-center gap-4 rounded-xl border border-zinc-100 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-800/50"
            >
              <div className="min-w-[180px]">
                <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  {tier.label}
                </p>
                <p className="text-xs text-zinc-400">{tier.range}</p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.0001"
                  value={tariff[tier.key]}
                  onChange={(e) =>
                    setTariff({ ...tariff, [tier.key]: parseFloat(e.target.value) })
                  }
                  className="w-28 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-right dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                />
                <span className="text-sm text-zinc-500 dark:text-zinc-400">บาท/หน่วย</span>
              </div>
            </div>
          ))}
        </div>

        {/* Ft, Service Charge, Ft Period */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
          <div>
            <label className="mb-1 block text-sm text-zinc-600 dark:text-zinc-300">
              ค่า Ft (สตางค์/หน่วย)
            </label>
            <input
              type="number"
              step="0.01"
              value={tariff.ftRate}
              onChange={(e) =>
                setTariff({ ...tariff, ftRate: parseFloat(e.target.value) })
              }
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-zinc-600 dark:text-zinc-300">
              ค่าบริการ (บาท/เดือน)
            </label>
            <input
              type="number"
              step="0.01"
              value={tariff.serviceCharge}
              onChange={(e) =>
                setTariff({ ...tariff, serviceCharge: parseFloat(e.target.value) })
              }
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-zinc-600 dark:text-zinc-300">
              งวด Ft (เริ่ม)
            </label>
            <input
              type="month"
              value={tariff.ftFrom}
              onChange={(e) => setTariff({ ...tariff, ftFrom: e.target.value })}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-zinc-600 dark:text-zinc-300">
              งวด Ft (สิ้นสุด)
            </label>
            <input
              type="month"
              value={tariff.ftTo}
              onChange={(e) => setTariff({ ...tariff, ftTo: e.target.value })}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            />
          </div>
        </div>

        {/* Source References */}
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-950/30 mb-4">
          <p className="text-sm font-medium text-blue-700 dark:text-blue-300 mb-2">แหล่งอ้างอิง</p>
          <ul className="text-xs text-blue-600 dark:text-blue-400 space-y-1">
            <li>- การไฟฟ้าส่วนภูมิภาค (PEA): อัตราค่าไฟฟ้าประเภท 2 กิจการขนาดเล็ก (pea.co.th/electricity-tariffs)</li>
            <li>- คณะกรรมการกำกับกิจการพลังงาน (กกพ.): ค่า Ft อัตโนมัติ (erc.or.th/th/automatic)</li>
            <li>- ประกาศ ณ วันที่ 1 มกราคม 2569</li>
          </ul>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleSave}
            className="rounded-lg bg-blue-600 px-6 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
          >
            บันทึกอัตราค่าไฟฟ้า
          </button>
          {saved && (
            <span className="text-sm text-green-600 dark:text-green-400">บันทึกแล้ว</span>
          )}
        </div>
      </div>

      {/* ═══ Node Management ═══ */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-lg font-semibold text-zinc-700 dark:text-zinc-200 mb-4">
          จัดการ Node
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-700">
                <th className="text-left py-3 px-4 font-semibold text-zinc-600 dark:text-zinc-300">ID</th>
                <th className="text-left py-3 px-4 font-semibold text-zinc-600 dark:text-zinc-300">ชื่อ Node</th>
                <th className="text-left py-3 px-4 font-semibold text-zinc-600 dark:text-zinc-300">ตำแหน่ง</th>
                <th className="text-center py-3 px-4 font-semibold text-zinc-600 dark:text-zinc-300">สถานะ</th>
                <th className="text-center py-3 px-4 font-semibold text-zinc-600 dark:text-zinc-300">จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {MOCK_NODES.map((node) => (
                <tr
                  key={node.id}
                  className="border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                >
                  <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400 font-mono">{node.id}</td>
                  <td className="py-3 px-4 font-medium text-zinc-700 dark:text-zinc-300">{node.name}</td>
                  <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400">{node.location}</td>
                  <td className="py-3 px-4 text-center">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        node.active
                          ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300"
                          : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
                      }`}
                    >
                      {node.active ? "ใช้งาน" : "ปิดใช้งาน"}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button className="rounded-lg border border-zinc-300 px-3 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-100 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-700 transition-colors">
                      แก้ไข
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button className="mt-4 rounded-lg border-2 border-dashed border-zinc-300 px-6 py-2 text-sm font-medium text-zinc-500 hover:border-blue-400 hover:text-blue-600 dark:border-zinc-600 dark:text-zinc-400 dark:hover:border-blue-500 dark:hover:text-blue-400 transition-colors">
          + เพิ่ม Node ใหม่
        </button>
      </div>

      {/* ═══ User Profile ═══ */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-lg font-semibold text-zinc-700 dark:text-zinc-200 mb-4">
          ข้อมูลผู้ใช้
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-zinc-600 dark:text-zinc-300 mb-1">ชื่อฟาร์ม</label>
            <input
              type="text"
              value={farmName}
              onChange={(e) => setFarmName(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            />
          </div>
          <div>
            <label className="block text-sm text-zinc-600 dark:text-zinc-300 mb-1">ชื่อเจ้าของ</label>
            <input
              type="text"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder="กรอกชื่อ-นามสกุล"
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm text-zinc-600 dark:text-zinc-300 mb-1">อีเมล</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@email.com"
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            />
          </div>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <button
            onClick={handleProfileSave}
            className="rounded-lg bg-blue-600 px-6 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
          >
            บันทึกข้อมูลผู้ใช้
          </button>
          {profileSaved && (
            <span className="text-sm text-green-600 dark:text-green-400">บันทึกแล้ว</span>
          )}
        </div>
      </div>
    </div>
  );
}
