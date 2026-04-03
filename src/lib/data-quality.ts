/**
 * Data Quality calculation utilities
 * Tracks uptime, missing data percentage, and record counts
 */

export interface QualityMetrics {
  uptimePercent: number;
  missingPercent: number;
  totalRecords: number;
  expectedRecords: number;
  collectionDays: number;
}

/**
 * Calculate expected records per day for each sensor type
 * Energy: 1 reading/sec = 86,400/day
 * Environment: 1 reading/5sec = 17,280/day
 * Light: 1 reading/10sec = 8,640/day
 */
export const EXPECTED_READINGS_PER_DAY = {
  energy: 86400,
  environment: 17280,
  light: 8640,
};

export function calculateDataQuality(
  actualRecords: number,
  days: number,
  sensorType: keyof typeof EXPECTED_READINGS_PER_DAY
): QualityMetrics {
  const expectedPerDay = EXPECTED_READINGS_PER_DAY[sensorType];
  const expectedRecords = expectedPerDay * days;

  if (expectedRecords === 0) {
    return {
      uptimePercent: 0,
      missingPercent: 100,
      totalRecords: 0,
      expectedRecords: 0,
      collectionDays: days,
    };
  }

  const uptimePercent =
    Math.round((actualRecords / expectedRecords) * 10000) / 100;
  const missingPercent = Math.round((100 - uptimePercent) * 100) / 100;

  return {
    uptimePercent: Math.min(100, uptimePercent),
    missingPercent: Math.max(0, missingPercent),
    totalRecords: actualRecords,
    expectedRecords,
    collectionDays: days,
  };
}
