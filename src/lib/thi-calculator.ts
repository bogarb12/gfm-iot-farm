import type { THILevel } from "@/types";

/**
 * Calculate THI (Temperature-Humidity Index)
 * Formula: 0.8×T + (RH/100)×(T−14.4) + 46.4
 * Reference: Zulovich & DeShazer (1990); Tao & Xin (2003)
 */
export function calculateTHI(temperature: number, humidity: number): number {
  return 0.8 * temperature + (humidity / 100) * (temperature - 14.4) + 46.4;
}

/**
 * Get THI level classification for laying hens
 * < 74: Normal | 74-79: Warning | 79-84: Danger | >84: Critical
 */
export function getTHILevel(thi: number): THILevel {
  if (thi < 74) return "normal";
  if (thi < 79) return "warning";
  if (thi < 84) return "danger";
  return "critical";
}

export function getTHIColor(level: THILevel): string {
  switch (level) {
    case "normal":
      return "#22c55e";
    case "warning":
      return "#eab308";
    case "danger":
      return "#f97316";
    case "critical":
      return "#ef4444";
  }
}

export function getTHILabel(level: THILevel): string {
  switch (level) {
    case "normal":
      return "ปกติ";
    case "warning":
      return "ระวัง";
    case "danger":
      return "อันตราย";
    case "critical":
      return "วิกฤต";
  }
}

export function getTemperatureColor(temp: number): string {
  if (temp >= 20 && temp <= 27) return "#22c55e";
  if (temp < 20 || (temp > 27 && temp <= 30)) return "#eab308";
  return "#ef4444";
}

export function getHumidityColor(rh: number): string {
  if (rh >= 60 && rh <= 70) return "#22c55e";
  if ((rh >= 50 && rh < 60) || (rh > 70 && rh <= 80)) return "#eab308";
  return "#ef4444";
}
