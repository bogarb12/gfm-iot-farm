"use client";

import { useEffect, useRef } from "react";
import {
  motion,
  useMotionValue,
  useTransform,
  useSpring,
  animate,
} from "framer-motion";
import { getTHILevel, getTHIColor, getTHILabel } from "@/lib/thi-calculator";

interface THIGaugeProps {
  value: number;
  size?: number;
  temperature?: number;
  humidity?: number;
}

/* ── constants ─────────────────────────────────────────── */
const THI_MIN = 60;
const THI_MAX = 95;
const ARC_DEG = 270; // open at bottom
const START_ANGLE = 135; // degrees from 12 o'clock (clockwise)
const STROKE_WIDTH_RATIO = 0.1; // stroke as fraction of size

/* zone boundaries mapped to 0-1 range */
const zones = [
  { end: 74, color: "#10b981" }, // emerald-500
  { end: 79, color: "#eab308" }, // yellow-500
  { end: 84, color: "#f97316" }, // orange-500
  { end: 95, color: "#ef4444" }, // red-500
];

function thiToFraction(thi: number): number {
  return Math.max(0, Math.min(1, (thi - THI_MIN) / (THI_MAX - THI_MIN)));
}

function polarToCartesian(
  cx: number,
  cy: number,
  r: number,
  angleDeg: number,
) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function describeArc(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number,
): string {
  const start = polarToCartesian(cx, cy, r, startDeg);
  const end = polarToCartesian(cx, cy, r, endDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`;
}

/* ── component ─────────────────────────────────────────── */
export default function THIGauge({
  value,
  size = 180,
  temperature,
  humidity,
}: THIGaugeProps) {
  const level = getTHILevel(value);
  const levelColor = getTHIColor(level);
  const label = getTHILabel(level);

  const strokeWidth = Math.round(size * STROKE_WIDTH_RATIO);
  const radius = (size - strokeWidth) / 2;
  const cx = size / 2;
  const cy = size / 2;

  /* arc length */
  const circumference = 2 * Math.PI * radius;
  const arcLength = (ARC_DEG / 360) * circumference;

  /* animated fraction 0→target */
  const fraction = thiToFraction(value);
  const motionFraction = useMotionValue(0);
  const springFraction = useSpring(motionFraction, {
    stiffness: 60,
    damping: 20,
    mass: 1,
  });

  /* animated number for the center display */
  const displayNumber = useMotionValue(0);
  const springNumber = useSpring(displayNumber, {
    stiffness: 60,
    damping: 20,
    mass: 1,
  });

  const displayText = useTransform(springNumber, (v) => v.toFixed(1));

  /* drive animations when value changes */
  const prevValue = useRef(value);
  useEffect(() => {
    motionFraction.set(fraction);
    displayNumber.set(value);
    prevValue.current = value;
  }, [value, fraction, motionFraction, displayNumber]);

  /* dashoffset transform: full arc → remaining */
  const dashOffset = useTransform(
    springFraction,
    (f: number) => arcLength * (1 - f),
  );

  /* needle angle */
  const needleAngle = useTransform(
    springFraction,
    (f: number) => START_ANGLE + ARC_DEG * f,
  );

  /* ── zone arcs (background reference colors) ─── */
  const zoneArcs: { d: string; color: string }[] = [];
  let prevFrac = 0;
  for (const zone of zones) {
    const endFrac = thiToFraction(zone.end);
    const startDeg = START_ANGLE + ARC_DEG * prevFrac;
    const endDeg = START_ANGLE + ARC_DEG * Math.min(endFrac, 1);
    if (endDeg > startDeg) {
      zoneArcs.push({
        d: describeArc(cx, cy, radius, startDeg, endDeg),
        color: zone.color,
      });
    }
    prevFrac = endFrac;
  }

  /* font sizes relative to gauge size */
  const valueFontSize = size * 0.22;
  const labelFontSize = size * 0.09;
  const subFontSize = size * 0.065;

  return (
    <div
      className="relative flex flex-col items-center"
      style={{ width: size, height: "auto" }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="overflow-visible"
      >
        <defs>
          {/* gradient for the fill arc */}
          <linearGradient id="thi-gauge-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="35%" stopColor="#eab308" />
            <stop offset="65%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#ef4444" />
          </linearGradient>

          {/* glow filter */}
          <filter id="thi-glow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* 1. Background track */}
        <path
          d={describeArc(cx, cy, radius, START_ANGLE, START_ANGLE + ARC_DEG)}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          className="stroke-zinc-200 dark:stroke-zinc-700"
        />

        {/* 2. Zone color segments (thin, behind fill) */}
        {zoneArcs.map((arc, i) => (
          <path
            key={i}
            d={arc.d}
            fill="none"
            stroke={arc.color}
            strokeWidth={strokeWidth * 0.35}
            strokeLinecap="butt"
            opacity={0.3}
          />
        ))}

        {/* 3. Tick marks */}
        {Array.from({ length: 8 }).map((_, i) => {
          const angle = START_ANGLE + (ARC_DEG / 7) * i;
          const inner = polarToCartesian(cx, cy, radius - strokeWidth * 0.7, angle);
          const outer = polarToCartesian(cx, cy, radius + strokeWidth * 0.7, angle);
          return (
            <line
              key={i}
              x1={inner.x}
              y1={inner.y}
              x2={outer.x}
              y2={outer.y}
              strokeWidth={i % 2 === 0 ? 2 : 1}
              className="stroke-zinc-300 dark:stroke-zinc-600"
            />
          );
        })}

        {/* 4. Animated fill arc */}
        <motion.path
          d={describeArc(cx, cy, radius, START_ANGLE, START_ANGLE + ARC_DEG)}
          fill="none"
          stroke="url(#thi-gauge-grad)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${arcLength} ${circumference}`}
          style={{ strokeDashoffset: dashOffset }}
          filter="url(#thi-glow)"
        />

        {/* 5. Needle */}
        <motion.g style={{ rotate: needleAngle, transformOrigin: `${cx}px ${cy}px` }}>
          <line
            x1={cx}
            y1={cy}
            x2={cx}
            y2={cy - radius + strokeWidth * 0.5}
            stroke={levelColor}
            strokeWidth={2.5}
            strokeLinecap="round"
          />
        </motion.g>

        {/* 6. Center dot */}
        <circle
          cx={cx}
          cy={cy}
          r={strokeWidth * 0.45}
          className="fill-zinc-400 dark:fill-zinc-500"
        />

        {/* 7. Center text */}
        <AnimatedNumber
          motionValue={displayText}
          x={cx}
          y={cy + valueFontSize * 0.55}
          fontSize={valueFontSize}
          color={levelColor}
        />

        {/* 8. Label below number */}
        <text
          x={cx}
          y={cy + valueFontSize * 0.55 + labelFontSize * 1.5}
          textAnchor="middle"
          fill={levelColor}
          fontSize={labelFontSize}
          fontWeight={600}
          className="select-none"
        >
          {label}
        </text>
      </svg>

      {/* Temperature & Humidity below gauge */}
      {(temperature !== undefined || humidity !== undefined) && (
        <div
          className="flex gap-4 text-zinc-500 dark:text-zinc-400 -mt-2"
          style={{ fontSize: subFontSize }}
        >
          {temperature !== undefined && (
            <span>
              <span className="text-zinc-400 dark:text-zinc-500">T </span>
              <span className="font-medium text-zinc-700 dark:text-zinc-300">
                {temperature.toFixed(1)}°C
              </span>
            </span>
          )}
          {humidity !== undefined && (
            <span>
              <span className="text-zinc-400 dark:text-zinc-500">RH </span>
              <span className="font-medium text-zinc-700 dark:text-zinc-300">
                {humidity.toFixed(1)}%
              </span>
            </span>
          )}
        </div>
      )}
    </div>
  );
}

/* ── animated number display (reads from MotionValue) ─── */
function AnimatedNumber({
  motionValue,
  x,
  y,
  fontSize,
  color,
}: {
  motionValue: ReturnType<typeof useTransform<number, string>>;
  x: number;
  y: number;
  fontSize: number;
  color: string;
}) {
  const ref = useRef<SVGTextElement>(null);

  useEffect(() => {
    const unsubscribe = motionValue.on("change", (v) => {
      if (ref.current) ref.current.textContent = v;
    });
    return unsubscribe;
  }, [motionValue]);

  return (
    <text
      ref={ref}
      x={x}
      y={y}
      textAnchor="middle"
      fill={color}
      fontSize={fontSize}
      fontWeight={700}
      className="select-none"
      style={{ fontVariantNumeric: "tabular-nums" }}
    >
      {motionValue.get()}
    </text>
  );
}
