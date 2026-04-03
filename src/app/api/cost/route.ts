import { prisma } from "@/lib/db";
import { NextRequest } from "next/server";
import { calculateElectricityCost } from "@/lib/cost-calculator";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const nodeId = searchParams.get("node_id");
  const period = searchParams.get("period") || "today"; // today | month | yesterday

  const now = new Date();
  let startDate: Date;
  let endDate = now;
  let prevStartDate: Date;
  let prevEndDate: Date;

  switch (period) {
    case "today":
      startDate = new Date(now);
      startDate.setHours(0, 0, 0, 0);
      prevStartDate = new Date(startDate);
      prevStartDate.setDate(prevStartDate.getDate() - 1);
      prevEndDate = new Date(startDate);
      break;
    case "month":
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      prevStartDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      prevEndDate = new Date(startDate);
      break;
    default:
      startDate = new Date(now);
      startDate.setHours(0, 0, 0, 0);
      prevStartDate = new Date(startDate);
      prevStartDate.setDate(prevStartDate.getDate() - 1);
      prevEndDate = new Date(startDate);
  }

  const nodeFilter = nodeId ? { nodeId: parseInt(nodeId) } : {};

  // Current period energy
  const currentEnergy = await prisma.energyReading.aggregate({
    where: {
      ...nodeFilter,
      recordedAt: { gte: startDate, lte: endDate },
    },
    _max: { energyKwh: true },
    _avg: { powerWatts: true },
  });

  // Previous period energy (for comparison)
  const prevEnergy = await prisma.energyReading.aggregate({
    where: {
      ...nodeFilter,
      recordedAt: { gte: prevStartDate, lte: prevEndDate },
    },
    _max: { energyKwh: true },
  });

  const currentKwh = Number(currentEnergy._max.energyKwh || 0);
  const prevKwh = Number(prevEnergy._max.energyKwh || 0);
  const currentCost = calculateElectricityCost(currentKwh);
  const prevCost = calculateElectricityCost(prevKwh);

  const changePercent =
    prevCost > 0
      ? Math.round(((currentCost - prevCost) / prevCost) * 10000) / 100
      : 0;

  // Per-node breakdown
  const nodes = await prisma.node.findMany({
    where: { isActive: true },
    select: { id: true, nodeName: true },
  });

  const nodeBreakdown = await Promise.all(
    nodes
      .filter((n) => !nodeId || n.id === parseInt(nodeId))
      .map(async (node) => {
        const energy = await prisma.energyReading.aggregate({
          where: {
            nodeId: node.id,
            recordedAt: { gte: startDate, lte: endDate },
          },
          _max: { energyKwh: true },
        });
        const kwh = Number(energy._max.energyKwh || 0);
        return {
          nodeId: node.id,
          nodeName: node.nodeName,
          kwh: Math.round(kwh * 100) / 100,
          costBaht: calculateElectricityCost(kwh),
        };
      })
  );

  return Response.json({
    period,
    current: {
      kwh: Math.round(currentKwh * 100) / 100,
      costBaht: currentCost,
      avgPowerWatts: Math.round(Number(currentEnergy._avg.powerWatts || 0) * 10) / 10,
    },
    previous: {
      kwh: Math.round(prevKwh * 100) / 100,
      costBaht: prevCost,
    },
    changePercent,
    nodes: nodeBreakdown,
  });
}
