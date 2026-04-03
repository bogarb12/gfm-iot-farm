"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  ClipboardPlus,
  BarChart3,
  GitCompare,
  ShieldCheck,
  Bell,
  Users,
  Settings,
  Sprout,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { href: "/nodes", label: "Node Detail", Icon: Building2 },
  { href: "/production", label: "บันทึกผลผลิต", Icon: ClipboardPlus },
  { href: "/history", label: "ประวัติ & วิเคราะห์", Icon: BarChart3 },
  { href: "/correlation", label: "ความสัมพันธ์", Icon: GitCompare },
  { href: "/data-quality", label: "คุณภาพข้อมูล", Icon: ShieldCheck },
  { href: "/alerts", label: "การแจ้งเตือน", Icon: Bell },
  { href: "/settings/users", label: "จัดการผู้ใช้", Icon: Users },
  { href: "/settings", label: "ตั้งค่า", Icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  function isActive(href: string) {
    if (href === "/dashboard") return pathname === "/gfm-iot/dashboard" || pathname === "/gfm-iot" || pathname === "/gfm-iot/";
    return pathname.startsWith(`/gfm-iot${href}`);
  }

  return (
    <>
      {/* Sidebar (desktop only — mobile uses BottomNav) */}
      <aside
        className="hidden lg:flex fixed top-0 left-0 z-40 h-full w-64
          bg-[var(--surface)] border-r border-[var(--border)]
          flex-col lg:static lg:z-auto"
      >
        {/* Logo */}
        <div className="h-14 flex items-center gap-2 px-4 border-b border-[var(--border)] shrink-0">
          <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center">
            <Sprout size={20} strokeWidth={2} className="text-white" />
          </div>
          <span className="font-semibold text-sm text-[var(--foreground)]">GFM IoT Farm</span>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 px-2">
          <ul className="space-y-0.5">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`
                      flex items-center gap-3 px-3 py-2 rounded-lg text-sm
                      transition-colors duration-150
                      ${
                        active
                          ? "bg-emerald-600/10 text-emerald-600 dark:text-emerald-400 font-medium"
                          : "text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
                      }
                    `}
                  >
                    <item.Icon size={20} strokeWidth={1.5} />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer */}
        <div className="border-t border-[var(--border)] px-4 py-3 text-xs text-[var(--muted)]">
          GFM IoT Farm v0.1
        </div>
      </aside>
    </>
  );
}
