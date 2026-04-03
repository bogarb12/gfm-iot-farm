"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Building2, PlusCircle, Bell, Settings } from "lucide-react";

const BASE_PATH = "/gfm-iot";

const TAB_ITEMS = [
  {
    href: "/dashboard",
    label: "หน้าแรก",
    Icon: Home,
  },
  {
    href: "/nodes/1",
    label: "โรงเรือน",
    Icon: Building2,
  },
  {
    href: "/production",
    label: "บันทึก",
    isFab: true,
    Icon: PlusCircle,
  },
  {
    href: "/alerts",
    label: "แจ้งเตือน",
    hasNotification: true,
    Icon: Bell,
  },
  {
    href: "/settings",
    label: "ตั้งค่า",
    Icon: Settings,
  },
] as const;

export function BottomNav() {
  const pathname = usePathname();

  // Strip basePath before matching
  const cleanPath = pathname.startsWith(BASE_PATH)
    ? pathname.slice(BASE_PATH.length) || "/"
    : pathname;

  function isActive(href: string) {
    if (href === "/dashboard") {
      return cleanPath === "/dashboard" || cleanPath === "/" || cleanPath === "";
    }
    return cleanPath.startsWith(href);
  }

  return (
    <nav
      className="fixed bottom-0 inset-x-0 z-50 lg:hidden
        bg-white/80 dark:bg-black/80 backdrop-blur-2xl backdrop-saturate-150
        border-t border-black/5 dark:border-white/10"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex items-end justify-around h-16 px-1">
        {TAB_ITEMS.map((item) => {
          const active = isActive(item.href);

          // FAB center button
          if ("isFab" in item && item.isFab) {
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex flex-col items-center justify-center -mt-4 group"
              >
                <div
                  className={`
                    w-14 h-14 rounded-full flex items-center justify-center
                    shadow-lg shadow-emerald-600/30
                    transition-transform duration-150 active:scale-95
                    ${active
                      ? "bg-emerald-700 ring-2 ring-emerald-400 ring-offset-2 ring-offset-white dark:ring-offset-zinc-900"
                      : "bg-emerald-600 hover:bg-emerald-700"
                    }
                  `}
                >
                  <item.Icon size={28} strokeWidth={2} className="text-white" />
                </div>
                <span
                  className={`text-[10px] mt-1 font-medium ${
                    active ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-400 dark:text-zinc-500"
                  }`}
                >
                  {item.label}
                </span>
              </Link>
            );
          }

          // Normal tab
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center justify-center flex-1 pt-2 pb-1 group"
            >
              <div className="relative">
                <span
                  className={`transition-colors duration-150 ${
                    active ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-400 dark:text-zinc-500"
                  }`}
                >
                  <item.Icon
                    size={24}
                    strokeWidth={active ? 2.5 : 1.5}
                    fill={active ? "currentColor" : "none"}
                  />
                </span>
                {"hasNotification" in item && item.hasNotification && (
                  <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-red-500 rounded-full ring-2 ring-white dark:ring-zinc-900" />
                )}
              </div>
              <span
                className={`text-[10px] mt-0.5 font-medium transition-colors duration-150 ${
                  active ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-400 dark:text-zinc-500"
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
