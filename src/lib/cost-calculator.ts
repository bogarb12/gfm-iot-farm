/**
 * Electricity Cost Calculator
 * Based on PEA Type 2 (Small Business, Low Voltage < 22kV)
 * Reference: การไฟฟ้าส่วนภูมิภาค (PEA) + กกพ. (ERC)
 */

export interface TariffConfig {
  tiers: { min: number; max: number | null; rate: number }[];
  ftRate: number; // สตางค์/หน่วย
  serviceCharge: number; // บาท/เดือน
  vatRate: number;
}

// Default tariff: PEA ประเภท 2 แรงดันต่ำ + Ft ม.ค.-เม.ย. 2569
export const DEFAULT_TARIFF: TariffConfig = {
  tiers: [
    { min: 0, max: 150, rate: 3.2484 },
    { min: 150, max: 400, rate: 4.2218 },
    { min: 400, max: null, rate: 4.4217 },
  ],
  ftRate: 9.72, // สตางค์/หน่วย
  serviceCharge: 33.29,
  vatRate: 0.07,
};

/**
 * Calculate electricity cost from kWh
 */
export function calculateElectricityCost(
  kwh: number,
  tariff: TariffConfig = DEFAULT_TARIFF
): number {
  let remaining = kwh;
  let baseCost = 0;

  for (const tier of tariff.tiers) {
    if (remaining <= 0) break;
    const tierMax = tier.max ? tier.max - tier.min : remaining;
    const units = Math.min(remaining, tierMax);
    baseCost += units * tier.rate;
    remaining -= units;
  }

  const ftCost = kwh * (tariff.ftRate / 100); // แปลงสตางค์เป็นบาท
  const subtotal = baseCost + ftCost + tariff.serviceCharge;
  const total = subtotal * (1 + tariff.vatRate);

  return Math.round(total * 100) / 100;
}

/**
 * Calculate cost per egg (บาท/ฟอง)
 */
export function calculateCostPerEgg(
  costBaht: number,
  totalEggs: number
): number | null {
  if (totalEggs <= 0) return null;
  return Math.round((costBaht / totalEggs) * 10000) / 10000;
}

/**
 * Calculate kWh per egg
 */
export function calculateKwhPerEgg(
  kwh: number,
  totalEggs: number
): number | null {
  if (totalEggs <= 0) return null;
  return Math.round((kwh / totalEggs) * 10000) / 10000;
}

/**
 * Calculate Energy Intensity (W/m²)
 */
export function calculateEnergyIntensity(
  avgPowerWatts: number,
  floorAreaM2: number
): number | null {
  if (floorAreaM2 <= 0) return null;
  return Math.round((avgPowerWatts / floorAreaM2) * 100) / 100;
}
