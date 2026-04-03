import { prisma } from "@/lib/db";
import { NextRequest } from "next/server";
import { calculateTHI, getTHILevel } from "@/lib/thi-calculator";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const nodeId = searchParams.get("node_id");
  const mode = searchParams.get("mode") || "current"; // current | daily | range

  if (mode === "current") {
    // Get latest environment readings for each node
    const nodes = await prisma.node.findMany({
      where: nodeId ? { id: parseInt(nodeId) } : { isActive: true },
      select: { id: true, nodeName: true },
    });

    const results = await Promise.all(
      nodes.map(async (node) => {
        const latest = await prisma.environmentReading.findFirst({
          where: { nodeId: node.id },
          orderBy: { recordedAt: "desc" },
        });

        if (!latest) return { nodeId: node.id, nodeName: node.nodeName, thi: null };

        const temp = Number(latest.temperature);
        const rh = Number(latest.humidity);
        const thi = calculateTHI(temp, rh);
        const level = getTHILevel(thi);

        return {
          nodeId: node.id,
          nodeName: node.nodeName,
          thi: Math.round(thi * 10) / 10,
          level,
          temperature: temp,
          humidity: rh,
          recordedAt: latest.recordedAt,
        };
      })
    );

    // Calculate average
    const validResults = results.filter((r) => r.thi !== null);
    const avgTHI =
      validResults.length > 0
        ? Math.round(
            (validResults.reduce((sum, r) => sum + (r.thi || 0), 0) /
              validResults.length) *
              10
          ) / 10
        : null;

    return Response.json({
      average: avgTHI
        ? { thi: avgTHI, level: getTHILevel(avgTHI) }
        : null,
      nodes: results,
    });
  }

  if (mode === "daily") {
    const days = parseInt(searchParams.get("days") || "30");
    const since = new Date(Date.now() - days * 86400 * 1000);

    const readings = await prisma.environmentReading.findMany({
      where: {
        ...(nodeId ? { nodeId: parseInt(nodeId) } : {}),
        recordedAt: { gte: since },
      },
      select: {
        nodeId: true,
        temperature: true,
        humidity: true,
        recordedAt: true,
      },
      orderBy: { recordedAt: "asc" },
    });

    // Group by date and calculate daily avg THI
    const dailyMap = new Map<string, { temps: number[]; rhs: number[] }>();
    for (const r of readings) {
      const date = r.recordedAt.toISOString().split("T")[0];
      if (!dailyMap.has(date)) dailyMap.set(date, { temps: [], rhs: [] });
      const day = dailyMap.get(date)!;
      day.temps.push(Number(r.temperature));
      day.rhs.push(Number(r.humidity));
    }

    const daily = Array.from(dailyMap.entries()).map(([date, { temps, rhs }]) => {
      const avgTemp = temps.reduce((a, b) => a + b, 0) / temps.length;
      const avgRH = rhs.reduce((a, b) => a + b, 0) / rhs.length;
      const thi = calculateTHI(avgTemp, avgRH);
      return {
        date,
        avgTemp: Math.round(avgTemp * 10) / 10,
        avgRH: Math.round(avgRH * 10) / 10,
        thi: Math.round(thi * 10) / 10,
        level: getTHILevel(thi),
      };
    });

    return Response.json(daily);
  }

  return Response.json({ error: "Invalid mode" }, { status: 400 });
}
