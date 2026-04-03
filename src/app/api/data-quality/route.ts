import { prisma } from "@/lib/db";
import { NextRequest } from "next/server";
import { calculateDataQuality, EXPECTED_READINGS_PER_DAY } from "@/lib/data-quality";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  const nodes = await prisma.node.findMany({
    where: { isActive: true },
    orderBy: { id: "asc" },
  });

  // Get active research period
  const activePeriod = await prisma.researchPeriod.findFirst({
    where: { isActive: true },
  });

  const startDate = from
    ? new Date(from)
    : activePeriod
      ? new Date(activePeriod.startDate)
      : new Date(Date.now() - 30 * 86400 * 1000);

  const endDate = to ? new Date(to) : new Date();
  const days = Math.ceil(
    (endDate.getTime() - startDate.getTime()) / 86400000
  );

  const dateFilter = { gte: startDate, lte: endDate };

  const nodeQuality = await Promise.all(
    nodes.map(async (node) => {
      const [envCount, energyCount, lightCount] = await Promise.all([
        prisma.environmentReading.count({
          where: { nodeId: node.id, recordedAt: dateFilter },
        }),
        prisma.energyReading.count({
          where: { nodeId: node.id, recordedAt: dateFilter },
        }),
        prisma.lightReading.count({
          where: { nodeId: node.id, recordedAt: dateFilter },
        }),
      ]);

      const envQuality = calculateDataQuality(envCount, days, "environment");
      const energyQuality = calculateDataQuality(energyCount, days, "energy");
      const lightQuality = calculateDataQuality(lightCount, days, "light");

      // Overall uptime = average of all sensors
      const overallUptime =
        Math.round(
          ((envQuality.uptimePercent +
            energyQuality.uptimePercent +
            lightQuality.uptimePercent) /
            3) *
            100
        ) / 100;

      return {
        nodeId: node.id,
        nodeName: node.nodeName,
        uptimePercent: overallUptime,
        missingPercent: Math.round((100 - overallUptime) * 100) / 100,
        collectionDays: days,
        totalRecords: envCount + energyCount + lightCount,
        sensors: {
          environment: envQuality,
          energy: energyQuality,
          light: lightQuality,
        },
      };
    })
  );

  // Production completeness
  const productionDays = await prisma.productionRecord.findMany({
    where: {
      recordDate: { gte: startDate, lte: endDate },
    },
    select: { recordDate: true },
    distinct: ["recordDate"],
  });

  const expectedProductionDays = days;
  const actualProductionDays = productionDays.length;

  return Response.json({
    period: { from: startDate, to: endDate, days },
    nodes: nodeQuality,
    production: {
      completeDays: actualProductionDays,
      expectedDays: expectedProductionDays,
      completionRate:
        expectedProductionDays > 0
          ? Math.round(
              (actualProductionDays / expectedProductionDays) * 10000
            ) / 100
          : 0,
    },
    warnings: nodeQuality
      .filter((n) => n.missingPercent > 10)
      .map(
        (n) =>
          `${n.nodeName} มี missing data ${n.missingPercent}% (> 10%) ควรตรวจสอบ`
      ),
  });
}
