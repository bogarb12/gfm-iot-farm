import { prisma } from "@/lib/db";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const nodeId = searchParams.get("node_id");
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const days = parseInt(searchParams.get("days") || "7");

  const where: Record<string, unknown> = {};
  if (nodeId) where.nodeId = parseInt(nodeId);

  if (from && to) {
    where.recordDate = {
      gte: new Date(from),
      lte: new Date(to),
    };
  } else {
    where.recordDate = {
      gte: new Date(Date.now() - days * 86400 * 1000),
    };
  }

  const records = await prisma.productionRecord.findMany({
    where,
    orderBy: { recordDate: "desc" },
    include: {
      node: { select: { nodeName: true } },
      user: { select: { displayName: true } },
    },
  });

  return Response.json(
    records.map((r) => ({
      id: Number(r.id),
      nodeId: r.nodeId,
      nodeName: r.node.nodeName,
      recordDate: r.recordDate,
      totalBirds: r.totalBirds,
      eggsCollected: r.eggsCollected,
      brokenEggs: r.brokenEggs,
      deadBirds: r.deadBirds,
      feedKg: r.feedKg ? Number(r.feedKg) : null,
      waterLiters: r.waterLiters ? Number(r.waterLiters) : null,
      notes: r.notes,
      productionRate:
        r.totalBirds > 0
          ? Math.round((r.eggsCollected / r.totalBirds) * 10000) / 100
          : 0,
      recordedBy: r.user?.displayName || null,
    }))
  );
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  const record = await prisma.productionRecord.upsert({
    where: {
      nodeId_recordDate: {
        nodeId: body.nodeId,
        recordDate: new Date(body.recordDate),
      },
    },
    update: {
      totalBirds: body.totalBirds,
      eggsCollected: body.eggsCollected,
      brokenEggs: body.brokenEggs || 0,
      deadBirds: body.deadBirds || 0,
      feedKg: body.feedKg,
      waterLiters: body.waterLiters,
      notes: body.notes,
      recordedBy: body.recordedBy,
    },
    create: {
      nodeId: body.nodeId,
      recordDate: new Date(body.recordDate),
      totalBirds: body.totalBirds,
      eggsCollected: body.eggsCollected,
      brokenEggs: body.brokenEggs || 0,
      deadBirds: body.deadBirds || 0,
      feedKg: body.feedKg,
      waterLiters: body.waterLiters,
      notes: body.notes,
      recordedBy: body.recordedBy,
    },
  });

  return Response.json(
    { id: Number(record.id), success: true },
    { status: 201 }
  );
}
