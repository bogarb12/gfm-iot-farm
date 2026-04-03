"use client";

import { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";

// Leaflet requires window — load map only on client
const FarmMap = dynamic(() => import("@/components/dashboard/FarmMap"), {
  ssr: false,
  loading: () => (
    <div className="h-48 md:h-64 w-full rounded-xl bg-zinc-100 dark:bg-zinc-800 animate-pulse flex items-center justify-center text-sm text-zinc-400">
      กำลังโหลดแผนที่...
    </div>
  ),
});

const DEFAULT_LAT = 14.9799;
const DEFAULT_LNG = 102.0978;

export default function FarmSettingsPage() {
  const [farmName, setFarmName] = useState("");
  const [address, setAddress] = useState("");
  const [lat, setLat] = useState(DEFAULT_LAT);
  const [lng, setLng] = useState(DEFAULT_LNG);

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load existing settings
  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/gfm-iot/api/farm");
        if (!res.ok) throw new Error("fetch failed");
        const data = await res.json();
        if (data.farm_name) setFarmName(data.farm_name);
        if (data.farm_address) setAddress(data.farm_address);
        if (data.farm_lat) setLat(parseFloat(data.farm_lat));
        if (data.farm_lng) setLng(parseFloat(data.farm_lng));
      } catch {
        // Use defaults on error
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleSave = useCallback(async () => {
    setSaving(true);
    setError("");
    setSaved(false);

    try {
      const res = await fetch("/gfm-iot/api/farm", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          farm_name: farmName,
          farm_address: address,
          farm_lat: String(lat),
          farm_lng: String(lng),
        }),
      });

      if (!res.ok) throw new Error("save failed");

      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      setError("ไม่สามารถบันทึกข้อมูลได้ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setSaving(false);
    }
  }, [farmName, address, lat, lng]);

  const handleLatChange = (value: string) => {
    const num = parseFloat(value);
    if (!isNaN(num) && num >= -90 && num <= 90) setLat(num);
    else if (value === "" || value === "-") setLat(0);
  };

  const handleLngChange = (value: string) => {
    const num = parseFloat(value);
    if (!isNaN(num) && num >= -180 && num <= 180) setLng(num);
    else if (value === "" || value === "-") setLng(0);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center">
        <p className="text-sm text-zinc-500">กำลังโหลด...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-2xl space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-zinc-800 dark:text-zinc-100">
            ตั้งค่าฟาร์ม
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            จัดการข้อมูลทั่วไปและตำแหน่งที่ตั้งของฟาร์ม
          </p>
        </div>

        {/* Form Card */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 space-y-5">
          {/* Farm Name */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              ชื่อฟาร์ม
            </label>
            <input
              type="text"
              value={farmName}
              onChange={(e) => setFarmName(e.target.value)}
              placeholder="เช่น GFM IoT Farm"
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-800 placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:placeholder:text-zinc-500 dark:focus:border-emerald-400 dark:focus:ring-emerald-400"
            />
          </div>

          {/* Address */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              ที่อยู่
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="เช่น 30 ถ.มิตรภาพ ต.ในเมือง อ.เมือง จ.นครราชสีมา"
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-800 placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:placeholder:text-zinc-500 dark:focus:border-emerald-400 dark:focus:ring-emerald-400"
            />
          </div>

          {/* Lat / Lng */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                ละติจูด
              </label>
              <input
                type="number"
                step="0.000001"
                value={lat}
                onChange={(e) => handleLatChange(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-800 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:focus:border-emerald-400 dark:focus:ring-emerald-400"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                ลองจิจูด
              </label>
              <input
                type="number"
                step="0.000001"
                value={lng}
                onChange={(e) => handleLngChange(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-800 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:focus:border-emerald-400 dark:focus:ring-emerald-400"
              />
            </div>
          </div>

          {/* Map Preview */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              ตำแหน่งบนแผนที่
            </label>
            <FarmMap
              lat={lat}
              lng={lng}
              farmName={farmName || "ฟาร์มของฉัน"}
            />
            <p className="mt-1.5 text-xs text-zinc-400 dark:text-zinc-500">
              แผนที่จะอัปเดตตามค่าละติจูดและลองจิจูดที่กรอก
            </p>
          </div>

          {/* Save Button */}
          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={handleSave}
              disabled={saving}
              className="rounded-lg bg-emerald-600 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-emerald-500 dark:hover:bg-emerald-600"
            >
              {saving ? "กำลังบันทึก..." : "บันทึก"}
            </button>
            {saved && (
              <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                บันทึกสำเร็จ
              </span>
            )}
            {error && (
              <span className="text-sm font-medium text-red-600 dark:text-red-400">
                {error}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
