import { prisma } from "@/lib/db";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const limit = parseInt(searchParams.get("limit") || "50");
  const unreadOnly = searchParams.get("unread") === "true";

  const alerts = await prisma.alert.findMany({
    where: unreadOnly ? { isRead: false } : {},
    orderBy: { createdAt: "desc" },
    take: limit,
    include: { node: { select: { nodeName: true } } },
  });

  return Response.json(
    alerts.map((a) => ({
      id: Number(a.id),
      nodeId: a.nodeId,
      nodeName: a.node.nodeName,
      metricType: a.metricType,
      thresholdValue: Number(a.thresholdValue),
      actualValue: Number(a.actualValue),
      severity: a.severity,
      isRead: a.isRead,
      createdAt: a.createdAt,
    }))
  );
}

export async function PUT(request: NextRequest) {
  const body = await request.json();

  if (body.markAllRead) {
    await prisma.alert.updateMany({
      where: { isRead: false },
      data: { isRead: true },
    });
    return Response.json({ success: true });
  }

  if (body.id) {
    await prisma.alert.update({
      where: { id: BigInt(body.id) },
      data: { isRead: true },
    });
    return Response.json({ success: true });
  }

  return Response.json({ error: "Invalid request" }, { status: 400 });
}
