// ─── Sensor Data Types ───────────────────────────────
export interface EnergyData {
  currentAmps: number;
  powerWatts: number;
  energyKwh: number;
  voltage: number;
  recordedAt: string;
}

export interface EnvironmentData {
  temperature: number;
  humidity: number;
  heatIndex: number | null;
  recordedAt: string;
}

export interface LightData {
  lux: number;
  recordedAt: string;
}

// ─── Node Types ──────────────────────────────────────
export interface NodeInfo {
  id: number;
  nodeName: string;
  location: string | null;
  description: string | null;
  isActive: boolean;
  lastSeenAt: string | null;
}

export interface NodeProfile {
  floorAreaM2: number | null;
  capacityBirds: number | null;
  ventilationType: string | null;
  lightProgram: string;
  lightOnTime: string;
  lightOffTime: string;
  groupType: string;
  intervention: string | null;
  birdBreed: string | null;
  birdAgeWeeks: number | null;
}

// ─── THI Types ───────────────────────────────────────
export type THILevel = "normal" | "warning" | "danger" | "critical";

export interface THIData {
  value: number;
  level: THILevel;
  temperature: number;
  humidity: number;
}

// ─── Production Types ────────────────────────────────
export interface ProductionEntry {
  nodeId: number;
  recordDate: string;
  totalBirds: number;
  eggsCollected: number;
  brokenEggs: number;
  deadBirds: number;
  feedKg: number | null;
  waterLiters: number | null;
  notes: string | null;
}

export interface ProductionSummary extends ProductionEntry {
  productionRate: number;
}

// ─── Alert Types ─────────────────────────────────────
export interface AlertInfo {
  id: number;
  nodeId: number;
  nodeName: string;
  metricType: string;
  thresholdValue: number;
  actualValue: number;
  severity: "warning" | "critical";
  isRead: boolean;
  createdAt: string;
}

// ─── Cost Types ──────────────────────────────────────
export interface CostEstimate {
  kwh: number;
  costBaht: number;
  costPerEgg: number | null;
  kwhPerEgg: number | null;
}

export interface TariffTier {
  tierName: string;
  ratePerUnit: number;
  minKwh: number;
  maxKwh: number | null;
}

// ─── Correlation Types ───────────────────────────────
export interface CorrelationResult {
  r: number;
  p: number;
  n: number;
  regression: {
    slope: number;
    intercept: number;
  };
}

export interface TimeLagResult {
  lag: number;
  r: number;
  p: number;
}

// ─── Dashboard Summary ───────────────────────────────
export interface DashboardSummary {
  avgTHI: THIData;
  totalEnergyKwh: number;
  estimatedCostBaht: number;
  costChangePercent: number;
  avgTemperature: number;
  avgHumidity: number;
  productionRate: number | null;
  nodes: NodeStatus[];
}

export interface NodeStatus {
  id: number;
  nodeName: string;
  isOnline: boolean;
  lastSeenAt: string | null;
  currentPower: number | null;
  currentTemp: number | null;
  currentHumidity: number | null;
  currentLux: number | null;
  currentTHI: number | null;
}

// ─── Data Quality ────────────────────────────────────
export interface DataQualityNode {
  nodeId: number;
  nodeName: string;
  uptimePercent: number;
  missingPercent: number;
  totalRecords: number;
  collectionDays: number;
}
