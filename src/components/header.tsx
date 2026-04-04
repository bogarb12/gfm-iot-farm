"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Sun, Moon, User, LogOut } from "lucide-react";
import NotificationDropdown from "@/components/notifications/NotificationDropdown";
import FarmOwnerSwitcher from "@/components/admin/FarmOwnerSwitcher";

export function Header() {
  const router = useRouter();
  const [dark, setDark] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("theme");
    if (stored === "dark" || (!stored && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
      setDark(true);
      document.documentElement.classList.add("dark");
    }
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  }

  return (
    <header className="relative z-[101] h-12 shrink-0 flex items-center justify-between bg-[var(--background)]/80 backdrop-blur-xl px-4 lg:px-6 lg:bg-[var(--surface)] lg:border-b lg:border-[var(--border)]">
      {/* Title on mobile */}
      <h1 className="text-base font-semibold lg:hidden text-[var(--foreground)]">
        GFM IoT Farm
      </h1>

      {/* Farm Owner Switcher (desktop — left area) */}
      <div className="hidden lg:block">
        <FarmOwnerSwitcher />
      </div>

      {/* Right actions — z-[101] อยู่เหนือ impersonate banner (z-[100]) */}
      <div className="relative z-[101] flex items-center gap-1">
        {/* Farm Owner Switcher (mobile) */}
        <div className="lg:hidden">
          <FarmOwnerSwitcher />
        </div>

        {/* Dark mode */}
        <button
          type="button"
          onClick={toggleTheme}
          className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-[var(--muted)] transition active:scale-90"
          aria-label="สลับโหมด"
        >
          {dark ? (
            <Sun size={22} strokeWidth={1.5} />
          ) : (
            <Moon size={22} strokeWidth={1.5} />
          )}
        </button>

        {/* Notifications */}
        <NotificationDropdown />

        {/* Profile dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowMenu(!showMenu)}
            className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition active:scale-90"
            aria-label="โปรไฟล์"
          >
            <div className="w-7 h-7 rounded-full bg-emerald-600 flex items-center justify-center">
              <User size={16} strokeWidth={1.5} className="text-white" />
            </div>
          </button>

          {showMenu && (
            <>
              <div className="fixed inset-0 z-[94]" onClick={() => setShowMenu(false)} />
              <div className="absolute right-0 top-full mt-2 z-[96] w-48 rounded-2xl bg-[var(--surface)] shadow-xl shadow-black/10 dark:shadow-black/40 overflow-hidden border border-[var(--border)]">
                <Link
                  href="/settings/profile"
                  onClick={() => setShowMenu(false)}
                  className="flex items-center gap-3 px-4 py-3.5 text-sm text-[var(--foreground)] active:bg-black/5 dark:active:bg-white/5 transition"
                >
                  <User size={20} strokeWidth={1.5} className="text-[var(--muted)]" />
                  โปรไฟล์
                </Link>
                <div className="h-px bg-[var(--border)] mx-4" />
                <button
                  type="button"
                  onClick={async () => {
                    setShowMenu(false);
                    await fetch("/gfm-iot/api/auth/signout", { method: "POST" });
                    document.cookie = "gfm-session-token=; path=/; max-age=0";
                    document.cookie = "gfm-csrf-token=; path=/; max-age=0";
                    document.cookie = "gfm-callback-url=; path=/; max-age=0";
                    router.push("/");
                    router.refresh();
                  }}
                  className="flex items-center gap-3 w-full px-4 py-3.5 text-sm text-red-500 active:bg-red-50 dark:active:bg-red-900/20 transition"
                >
                  <LogOut size={20} strokeWidth={1.5} />
                  ออกจากระบบ
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
