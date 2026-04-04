"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Bell,
  X,
  Check,
  CheckCheck,
  ShieldAlert,
  Flame,
  ThermometerSun,
  Wifi,
  WifiOff,
  Egg,
  ChevronRight,
  Settings,
  Trash2,
} from "lucide-react";

// ─── Types ──────────────────────────────────────────
type Severity = "critical" | "danger" | "warning" | "info";
type NotifCategory = "environment" | "production" | "system" | "sensor";

interface Notification {
  id: number;
  nodeId: number;
  nodeName: string;
  category: NotifCategory;
  severity: Severity;
  title: string;
  message: string;
  timeAgo: string;
  timestamp: string;
  isRead: boolean;
  isActionable: boolean;
  action?: string;
}

// ─── Mockup Notifications ──────────────────────────
const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: 1, nodeId: 2, nodeName: "โรงเรือน A2", category: "environment", severity: "critical",
    title: "THI วิกฤต!", message: "THI = 86.2 เกินเกณฑ์วิกฤต (> 84) ไก่เสี่ยงตายจากความร้อน",
    timeAgo: "2 นาทีที่แล้ว", timestamp: "2026-04-04T14:32:00", isRead: false, isActionable: true,
    action: "เปิดพัดลมเต็มกำลัง + สเปรย์น้ำ",
  },
  {
    id: 2, nodeId: 3, nodeName: "โรงเรือน B1", category: "environment", severity: "danger",
    title: "อุณหภูมิสูงมาก", message: "อุณหภูมิ 35.8°C เกินเกณฑ์ (> 33°C)",
    timeAgo: "8 นาทีที่แล้ว", timestamp: "2026-04-04T14:26:00", isRead: false, isActionable: true,
    action: "ตรวจสอบระบบระบายอากาศ",
  },
  {
    id: 3, nodeId: 1, nodeName: "โรงเรือน A1", category: "production", severity: "warning",
    title: "อัตราไข่ลดลง", message: "อัตราไข่วันนี้ 82% ต่ำกว่าค่าเฉลี่ย 7 วัน (91%)",
    timeAgo: "25 นาทีที่แล้ว", timestamp: "2026-04-04T14:09:00", isRead: false, isActionable: false,
  },
  {
    id: 4, nodeId: 4, nodeName: "โรงเรือน B2", category: "sensor", severity: "danger",
    title: "Sensor ออฟไลน์", message: "ไม่ได้รับข้อมูลมากกว่า 2 ชั่วโมง",
    timeAgo: "2 ชม. ที่แล้ว", timestamp: "2026-04-04T12:34:00", isRead: false, isActionable: true,
    action: "ตรวจสอบการเชื่อมต่อ",
  },
  {
    id: 5, nodeId: 2, nodeName: "โรงเรือน A2", category: "environment", severity: "warning",
    title: "ความชื้นต่ำ", message: "ความชื้น 42% ต่ำกว่าเกณฑ์ (< 50%)",
    timeAgo: "3 ชม. ที่แล้ว", timestamp: "2026-04-04T11:30:00", isRead: true, isActionable: false,
  },
  {
    id: 6, nodeId: 5, nodeName: "โรงเรือน C1", category: "system", severity: "info",
    title: "สรุปรายวัน", message: "ผลผลิตรวม 10,610 ฟอง | ค่าไฟ ฿259 | Uptime 98.2%",
    timeAgo: "6 ชม. ที่แล้ว", timestamp: "2026-04-04T08:00:00", isRead: true, isActionable: false,
  },
  {
    id: 7, nodeId: 1, nodeName: "โรงเรือน A1", category: "environment", severity: "warning",
    title: "THI ระดับเตือน", message: "THI = 78.5 เข้าสู่ระดับเตือน (74-79)",
    timeAgo: "8 ชม. ที่แล้ว", timestamp: "2026-04-04T06:30:00", isRead: true, isActionable: false,
  },
  {
    id: 8, nodeId: 3, nodeName: "โรงเรือน B1", category: "production", severity: "info",
    title: "บันทึกผลผลิตสำเร็จ", message: "โรงเรือน B1 บันทึก 2,200 ฟอง (78.6%)",
    timeAgo: "1 วันที่แล้ว", timestamp: "2026-04-03T16:00:00", isRead: true, isActionable: false,
  },
];

// ─── Helpers ────────────────────────────────────────
const SEV_ICON: Record<Severity, typeof ShieldAlert> = {
  critical: ShieldAlert,
  danger: Flame,
  warning: ThermometerSun,
  info: Bell,
};

const SEV_COLORS: Record<Severity, { bg: string; text: string; dot: string; ring: string }> = {
  critical: { bg: "bg-red-50 dark:bg-red-950/40", text: "text-red-600 dark:text-red-400", dot: "bg-red-500", ring: "ring-red-200 dark:ring-red-800" },
  danger: { bg: "bg-orange-50 dark:bg-orange-950/40", text: "text-orange-600 dark:text-orange-400", dot: "bg-orange-500", ring: "ring-orange-200 dark:ring-orange-800" },
  warning: { bg: "bg-yellow-50 dark:bg-yellow-950/40", text: "text-yellow-600 dark:text-yellow-400", dot: "bg-yellow-500", ring: "ring-yellow-200 dark:ring-yellow-800" },
  info: { bg: "bg-zinc-50 dark:bg-zinc-800/40", text: "text-zinc-500 dark:text-zinc-400", dot: "bg-zinc-400", ring: "ring-zinc-200 dark:ring-zinc-700" },
};

const CAT_ICON: Record<NotifCategory, typeof Flame> = {
  environment: ThermometerSun,
  production: Egg,
  system: Bell,
  sensor: Wifi,
};

type FilterType = "all" | "unread" | NotifCategory;

export default function NotificationDropdown() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
  const [filter, setFilter] = useState<FilterType>("all");
  const ref = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const criticalCount = notifications.filter((n) => !n.isRead && (n.severity === "critical" || n.severity === "danger")).length;

  // Close on click outside
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    if (open) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  function markAsRead(id: number) {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  }

  function markAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }

  function removeNotification(id: number) {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }

  const filtered = notifications.filter((n) => {
    if (filter === "all") return true;
    if (filter === "unread") return !n.isRead;
    return n.category === filter;
  });

  return (
    <div className="relative" ref={ref}>
      {/* Bell Button */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`relative w-9 h-9 flex items-center justify-center rounded-full transition active:scale-90 ${
          open
            ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400"
            : "hover:bg-black/5 dark:hover:bg-white/10 text-[var(--muted)]"
        }`}
        aria-label="แจ้งเตือน"
      >
        <Bell size={22} strokeWidth={1.5} />
        {unreadCount > 0 && (
          <span
            className={`absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center rounded-full text-[10px] font-bold text-white px-1 ${
              criticalCount > 0 ? "bg-red-500 animate-pulse" : "bg-emerald-500"
            }`}
          >
            {unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Panel */}
      {open && (
        <div className="absolute right-0 top-full mt-2 z-[95] w-[380px] max-h-[520px] flex flex-col rounded-2xl bg-[var(--surface)] shadow-xl shadow-black/10 dark:shadow-black/40 border border-[var(--border)] overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)]">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-[var(--foreground)]">การแจ้งเตือน</h3>
              {unreadCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[20px] h-5 rounded-full bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400 text-[10px] font-bold px-1.5">
                  {unreadCount}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1">
              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  className="flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-medium text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-900/20 transition"
                  title="อ่านทั้งหมด"
                >
                  <CheckCheck size={12} />
                  อ่านทั้งหมด
                </button>
              )}
              <button
                onClick={() => setOpen(false)}
                className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-[var(--muted)] transition"
              >
                <X size={14} />
              </button>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex gap-1 px-3 py-2 border-b border-[var(--border)] overflow-x-auto">
            {([
              { key: "all", label: "ทั้งหมด" },
              { key: "unread", label: "ยังไม่อ่าน" },
              { key: "environment", label: "สภาพแวดล้อม" },
              { key: "production", label: "ผลผลิต" },
              { key: "sensor", label: "เซ็นเซอร์" },
              { key: "system", label: "ระบบ" },
            ] as { key: FilterType; label: string }[]).map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-medium transition ${
                  filter === f.key
                    ? "bg-emerald-600 text-white"
                    : "bg-zinc-100 text-zinc-500 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Notification List */}
          <div className="flex-1 overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="py-10 text-center">
                <Bell size={28} className="mx-auto text-zinc-300 dark:text-zinc-600 mb-2" />
                <p className="text-sm text-[var(--muted)]">ไม่มีการแจ้งเตือน</p>
              </div>
            ) : (
              <div className="divide-y divide-[var(--border)]">
                {filtered.map((notif) => {
                  const sev = SEV_COLORS[notif.severity];
                  const Icon = SEV_ICON[notif.severity];

                  return (
                    <div
                      key={notif.id}
                      className={`relative px-4 py-3 transition hover:bg-black/[0.02] dark:hover:bg-white/[0.02] ${
                        !notif.isRead ? sev.bg : ""
                      }`}
                    >
                      <div className="flex gap-3">
                        {/* Icon */}
                        <div className={`shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${notif.isRead ? "bg-zinc-100 dark:bg-zinc-800" : sev.bg} ring-1 ${sev.ring}`}>
                          <Icon size={16} className={sev.text} />
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="text-xs font-bold text-[var(--foreground)] truncate">
                              {notif.title}
                            </span>
                            {!notif.isRead && (
                              <span className={`shrink-0 h-2 w-2 rounded-full ${sev.dot}`} />
                            )}
                          </div>
                          <p className="text-[11px] text-[var(--muted)] leading-relaxed">
                            {notif.message}
                          </p>
                          <div className="flex items-center gap-2 mt-1.5">
                            <span className="text-[10px] text-zinc-400">{notif.nodeName}</span>
                            <span className="text-[10px] text-zinc-300 dark:text-zinc-600">|</span>
                            <span className="text-[10px] text-zinc-400">{notif.timeAgo}</span>
                          </div>

                          {/* Action suggestion */}
                          {notif.isActionable && notif.action && !notif.isRead && (
                            <div className="mt-2 flex items-center gap-2">
                              <Link
                                href={`/nodes/${notif.nodeId}`}
                                onClick={() => { markAsRead(notif.id); setOpen(false); }}
                                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[10px] font-semibold text-white transition active:scale-95 ${
                                  notif.severity === "critical" ? "bg-red-500 hover:bg-red-600" : "bg-orange-500 hover:bg-orange-600"
                                }`}
                              >
                                {notif.action}
                                <ChevronRight size={10} />
                              </Link>
                            </div>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="shrink-0 flex flex-col gap-1">
                          {!notif.isRead && (
                            <button
                              onClick={() => markAsRead(notif.id)}
                              className="w-6 h-6 flex items-center justify-center rounded-md hover:bg-black/5 dark:hover:bg-white/10 text-zinc-400 transition"
                              title="ทำเครื่องหมายว่าอ่านแล้ว"
                            >
                              <Check size={12} />
                            </button>
                          )}
                          <button
                            onClick={() => removeNotification(notif.id)}
                            className="w-6 h-6 flex items-center justify-center rounded-md hover:bg-red-50 dark:hover:bg-red-900/20 text-zinc-300 hover:text-red-400 transition"
                            title="ลบ"
                          >
                            <Trash2 size={11} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between px-4 py-2.5 border-t border-[var(--border)] bg-zinc-50/50 dark:bg-zinc-800/30">
            <Link
              href="/alerts"
              onClick={() => setOpen(false)}
              className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              ดูทั้งหมด
            </Link>
            <Link
              href="/alerts"
              onClick={() => setOpen(false)}
              className="flex items-center gap-1 text-[10px] text-[var(--muted)] hover:text-[var(--foreground)] transition"
            >
              <Settings size={11} />
              ตั้งค่าเกณฑ์
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
