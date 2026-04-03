"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import Link from "next/link";

interface NodeCardData {
  id: number;
  name: string;
  online: boolean;
  temp: number;
  rh: number;
  thi: number;
  thiLevel: string;
  power: number;
  lux: number;
  eggs: number;
  birds: number;
  rate: number;
}

interface NodeCarouselProps {
  nodes: NodeCardData[];
}

/* ---------- THI helpers ---------- */

const thiGradient: Record<string, string> = {
  normal:
    "from-green-50/80 to-green-100/40 border-green-200 dark:from-green-950/40 dark:to-green-900/20 dark:border-green-800",
  warning:
    "from-yellow-50/80 to-yellow-100/40 border-yellow-200 dark:from-yellow-950/40 dark:to-yellow-900/20 dark:border-yellow-800",
  danger:
    "from-orange-50/80 to-orange-100/40 border-orange-200 dark:from-orange-950/40 dark:to-orange-900/20 dark:border-orange-800",
  critical:
    "from-red-50/80 to-red-100/40 border-red-200 dark:from-red-950/40 dark:to-red-900/20 dark:border-red-800",
};

const thiText: Record<string, string> = {
  normal: "text-green-600 dark:text-green-400",
  warning: "text-yellow-600 dark:text-yellow-400",
  danger: "text-orange-600 dark:text-orange-400",
  critical: "text-red-600 dark:text-red-400",
};

const thiBadge: Record<string, string> = {
  normal: "bg-green-100 text-green-700 dark:bg-green-900/60 dark:text-green-300",
  warning: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/60 dark:text-yellow-300",
  danger: "bg-orange-100 text-orange-700 dark:bg-orange-900/60 dark:text-orange-300",
  critical: "bg-red-100 text-red-700 dark:bg-red-900/60 dark:text-red-300",
};

const thiLabel: Record<string, string> = {
  normal: "ปกติ",
  warning: "เฝ้าระวัง",
  danger: "อันตราย",
  critical: "วิกฤต",
};

/* ---------- Component ---------- */

export default function NodeCarousel({ nodes }: NodeCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    // card width (280) + gap (12)
    const idx = Math.round(el.scrollLeft / 292);
    setActiveIndex(Math.min(idx, nodes.length - 1));
  }, [nodes.length]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener("scroll", handleScroll, { passive: true });
    return () => el.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  const scrollTo = (index: number) => {
    scrollRef.current?.scrollTo({ left: index * 292, behavior: "smooth" });
  };

  if (nodes.length === 0) return null;

  return (
    <div className="space-y-3">
      {/* Scrollable container */}
      <div
        ref={scrollRef}
        className="no-scrollbar flex gap-3 overflow-x-auto scroll-smooth px-1 py-1"
        style={{
          scrollSnapType: "x mandatory",
          WebkitOverflowScrolling: "touch",
        }}
      >
        {nodes.map((node) => (
          <NodeCard key={node.id} node={node} />
        ))}
      </div>

      {/* Dots indicator */}
      {nodes.length > 1 && (
        <div className="flex items-center justify-center gap-1.5">
          {nodes.map((_, i) => (
            <button
              key={i}
              onClick={() => scrollTo(i)}
              aria-label={`ไปที่การ์ดที่ ${i + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === activeIndex
                  ? "w-6 bg-emerald-500"
                  : "w-1.5 bg-zinc-300 dark:bg-zinc-600"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- Single card ---------- */

function NodeCard({ node }: { node: NodeCardData }) {
  const level = node.thiLevel || "normal";
  const isOffline = !node.online;

  return (
    <div
      className={`relative flex-shrink-0 w-[280px] rounded-2xl border bg-gradient-to-br p-5 shadow-sm transition-shadow hover:shadow-md ${
        thiGradient[level] ?? thiGradient.normal
      } ${isOffline ? "opacity-60 grayscale-[40%]" : ""}`}
      style={{ scrollSnapAlign: "start" }}
    >
      {/* Offline overlay */}
      {isOffline && (
        <div className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-zinc-900/10 dark:bg-zinc-900/30">
          <span className="rounded-full bg-zinc-800/80 px-4 py-1.5 text-sm font-semibold text-white">
            ออฟไลน์
          </span>
        </div>
      )}

      {/* Header: name + status */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-100 truncate max-w-[180px]">
          {node.name}
        </h3>
        <span className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
          {node.online ? (
            <>
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-green-500 shadow-[0_0_6px_rgba(34,197,94,0.6)]" />
              </span>
              ออนไลน์
            </>
          ) : (
            <>
              <span className="h-2.5 w-2.5 rounded-full bg-zinc-400" />
              ออฟไลน์
            </>
          )}
        </span>
      </div>

      {/* THI hero */}
      <div className="mt-4 flex items-baseline gap-2">
        <span className={`text-4xl font-bold tracking-tight ${thiText[level] ?? thiText.normal}`}>
          {node.thi.toFixed(1)}
        </span>
        <span className="text-sm text-zinc-400 dark:text-zinc-500">THI</span>
        <span
          className={`ml-auto inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
            thiBadge[level] ?? thiBadge.normal
          }`}
        >
          {thiLabel[level] ?? level}
        </span>
      </div>

      {/* 2x2 grid */}
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <MiniStat label="อุณหภูมิ" value={`${node.temp.toFixed(1)}°C`} />
        <MiniStat label="ความชื้น" value={`${node.rh.toFixed(1)}%`} />
        <MiniStat label="พลังงาน" value={`${node.power.toFixed(0)} W`} />
        <MiniStat label="ผลผลิต" value={`${node.rate.toFixed(1)}%`} />
      </div>

      {/* CTA button */}
      <Link
        href={`/nodes/${node.id}`}
        className="mt-4 flex w-full items-center justify-center gap-1 rounded-xl bg-white/70 px-3 py-2 text-sm font-medium text-zinc-700 backdrop-blur transition-colors hover:bg-white dark:bg-zinc-800/60 dark:text-zinc-200 dark:hover:bg-zinc-800"
      >
        ดูรายละเอียด
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="h-4 w-4"
        >
          <path
            fillRule="evenodd"
            d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z"
            clipRule="evenodd"
          />
        </svg>
      </Link>
    </div>
  );
}

/* ---------- Mini stat cell ---------- */

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-white/50 px-3 py-2 dark:bg-zinc-800/40">
      <span className="block text-[11px] text-zinc-500 dark:text-zinc-400">
        {label}
      </span>
      <span className="text-sm font-semibold text-zinc-800 dark:text-zinc-100">
        {value}
      </span>
    </div>
  );
}
