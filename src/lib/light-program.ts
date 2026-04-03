/**
 * Light Program Compliance checker
 * Standard: 16L:8D (16 hours light, 8 hours dark)
 * Default schedule: 04:00 - 20:00
 */

export function isLightExpectedOn(
  time: Date,
  lightOnTime = "04:00",
  lightOffTime = "20:00"
): boolean {
  const hours = time.getHours();
  const minutes = time.getMinutes();
  const current = hours * 60 + minutes;

  const [onH, onM] = lightOnTime.split(":").map(Number);
  const [offH, offM] = lightOffTime.split(":").map(Number);
  const onMinutes = onH * 60 + onM;
  const offMinutes = offH * 60 + offM;

  if (onMinutes < offMinutes) {
    return current >= onMinutes && current < offMinutes;
  }
  // Overnight schedule
  return current >= onMinutes || current < offMinutes;
}

export function checkLightCompliance(
  lux: number,
  time: Date,
  lightOnTime = "04:00",
  lightOffTime = "20:00",
  minLux = 15
): { compliant: boolean; expected: "on" | "off"; actual: "on" | "off" } {
  const expected = isLightExpectedOn(time, lightOnTime, lightOffTime)
    ? "on"
    : "off";
  const actual = lux >= minLux ? "on" : "off";
  return { compliant: expected === actual, expected, actual };
}

/**
 * Calculate compliance percentage over a period
 */
export function calculateComplianceRate(
  readings: { lux: number; recordedAt: Date }[],
  lightOnTime = "04:00",
  lightOffTime = "20:00"
): number {
  if (readings.length === 0) return 100;

  let compliant = 0;
  for (const r of readings) {
    const result = checkLightCompliance(r.lux, r.recordedAt, lightOnTime, lightOffTime);
    if (result.compliant) compliant++;
  }

  return Math.round((compliant / readings.length) * 10000) / 100;
}
