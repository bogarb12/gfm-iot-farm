import { prisma } from "@/lib/db";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const nodeId = searchParams.get("node_id");
  const type = searchParams.get("type") || "environment"; // energy | environment | light
  const hours = parseInt(searchParams.get("hours") || "1");
  const limit = parseInt(searchParams.get("limit") || "500");

  const since = new Date(Date.now() - hours * 3600 * 1000);
  const where = {
    ...(nodeId ? { nodeId: parseInt(nodeId) } : {}),
    recordedAt: { gte: since },
  };

  switch (type) {
    case "energy": {
      const data = await prisma.energyReading.findMany({
        where,
        orderBy: { recordedAt: "desc" },
        take: limit,
        include: { node: { select: { nodeName: true } } },
      });
      return Response.json(
        data.map((d) => ({
          nodeId: d.nodeId,
          nodeName: d.node.nodeName,
          currentAmps: Number(d.currentAmps),
          powerWatts: Number(d.powerWatts),
          energyKwh: Number(d.energyKwh),
          voltage: Number(d.voltage),
          recordedAt: d.recordedAt,
        }))
      );
    }

    case "environment": {
      const data = await prisma.environmentReading.findMany({
        where,
        orderBy: { recordedAt: "desc" },
        take: limit,
        include: { node: { select: { nodeName: true } } },
      });
      return Response.json(
        data.map((d) => ({
          nodeId: d.nodeId,
          nodeName: d.node.nodeName,
          temperature: Number(d.temperature),
          humidity: Number(d.humidity),
          heatIndex: d.heatIndex ? Number(d.heatIndex) : null,
          recordedAt: d.recordedAt,
        }))
      );
    }

    case "light": {
      const data = await prisma.lightReading.findMany({
        where,
        orderBy: { recordedAt: "desc" },
        take: limit,
        include: { node: { select: { nodeName: true } } },
      });
      return Response.json(
        data.map((d) => ({
          nodeId: d.nodeId,
          nodeName: d.node.nodeName,
          lux: Number(d.lux),
          recordedAt: d.recordedAt,
        }))
      );
    }

    default:
      return Response.json({ error: "Invalid type" }, { status: 400 });
  }
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { type, nodeId, ...data } = body;

  // Update node last_seen_at
  await prisma.node.update({
    where: { id: nodeId },
    data: { lastSeenAt: new Date() },
  });

  switch (type) {
    case "energy":
      await prisma.energyReading.create({
        data: {
          nodeId,
          currentAmps: data.currentAmps,
          powerWatts: data.powerWatts,
          energyKwh: data.energyKwh,
          voltage: data.voltage || 220,
          recordedAt: new Date(data.recordedAt || Date.now()),
        },
      });
      break;

    case "environment":
      await prisma.environmentReading.create({
        data: {
          nodeId,
          temperature: data.temperature,
          humidity: data.humidity,
          heatIndex: data.heatIndex,
          recordedAt: new Date(data.recordedAt || Date.now()),
        },
      });
      break;

    case "light":
      await prisma.lightReading.create({
        data: {
          nodeId,
          lux: data.lux,
          recordedAt: new Date(data.recordedAt || Date.now()),
        },
      });
      break;

    default:
      return Response.json({ error: "Invalid type" }, { status: 400 });
  }

  return Response.json({ success: true }, { status: 201 });
}
