import { prisma } from "@/lib/db";
import { NextRequest } from "next/server";
import {
  calculateElectricityCost,
  calculateCostPerEgg,
  calculateKwhPerEgg,
  calculateEnergyIntensity,
} from "@/lib/cost-calculator";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const nodeId = searchParams.get("node_id");
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const period = searchParams.get("period") || "today"; // today | month | custom

  let startDate: Date;
  let endDate = new Date();

  switch (period) {
    case "today":
      startDate = new Date();
      startDate.setHours(0, 0, 0, 0);
      break;
    case "month":
      startDate = new Date();
      startDate.setDate(1);
      startDate.setHours(0, 0, 0, 0);
      break;
    case "custom":
      startDate = from ? new Date(from) : new Date();
      endDate = to ? new Date(to) : new Date();
      break;
    default:
      startDate = new Date();
      startDate.setHours(0, 0, 0, 0);
  }

  const nodeFilter = nodeId ? { nodeId: parseInt(nodeId) } : {};

  // Get total energy (kWh) for the period
  const energyData = await prisma.energyReading.findMany({
    where: {
      ...nodeFilter,
      recordedAt: { gte: startDate, lte: endDate },
    },
    select: {
      nodeId: true,
      powerWatts: true,
      energyKwh: true,
      recordedAt: true,
    },
    orderBy: { recordedAt: "desc" },
  });

  // Get production data
  const productionData = await prisma.productionRecord.findMany({
    where: {
      ...nodeFilter,
      recordDate: { gte: startDate, lte: endDate },
    },
  });

  // Get node profiles for area
  const profiles = await prisma.nodeProfile.findMany({
    where: nodeId ? { nodeId: parseInt(nodeId) } : {},
  });
  const profileMap = new Map(profiles.map((p) => [p.nodeId, p]));

  // Group by node
  const nodeMap = new Map<
    number,
    { energyKwh: number; avgPower: number; powerReadings: number[] }
  >();
  for (const e of energyData) {
    if (!nodeMap.has(e.nodeId)) {
      nodeMap.set(e.nodeId, { energyKwh: 0, avgPower: 0, powerReadings: [] });
    }
    const n = nodeMap.get(e.nodeId)!;
    n.energyKwh = Math.max(n.energyKwh, Number(e.energyKwh));
    n.powerReadings.push(Number(e.powerWatts));
  }

  // Calculate per-node metrics
  const totalEggs = productionData.reduce((s, p) => s + p.eggsCollected, 0);
  const totalBirds = productionData.reduce((s, p) => s + p.totalBirds, 0);
  let totalKwh = 0;

  const nodeMetrics = Array.from(nodeMap.entries()).map(([nId, data]) => {
    const avgPower =
      data.powerReadings.reduce((a, b) => a + b, 0) / data.powerReadings.length;
    const profile = profileMap.get(nId);
    const area = profile ? Number(profile.floorAreaM2) : null;
    const birds = profile?.capacityBirds || null;

    totalKwh += data.energyKwh;

    return {
      nodeId: nId,
      energyKwh: Math.round(data.energyKwh * 100) / 100,
      avgPowerWatts: Math.round(avgPower * 10) / 10,
      kwhPerBird: birds && birds > 0
        ? Math.round((data.energyKwh / birds) * 10000) / 10000
        : null,
      kwhPerM2: area && area > 0
        ? Math.round((data.energyKwh / area) * 100) / 100
        : null,
      energyIntensity: area && area > 0
        ? calculateEnergyIntensity(avgPower, area)
        : null,
    };
  });

  const totalCost = calculateElectricityCost(totalKwh);
  const costPerEgg = calculateCostPerEgg(totalCost, totalEggs);
  const kwhPerEgg = calculateKwhPerEgg(totalKwh, totalEggs);

  return Response.json({
    period: { from: startDate, to: endDate },
    summary: {
      totalKwh: Math.round(totalKwh * 100) / 100,
      totalCostBaht: totalCost,
      totalEggs,
      totalBirds,
      productionRate:
        totalBirds > 0
          ? Math.round((totalEggs / totalBirds) * 10000) / 100
          : null,
      costPerEgg,
      kwhPerEgg,
    },
    nodes: nodeMetrics,
  });
}
