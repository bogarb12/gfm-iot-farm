import { prisma } from "@/lib/db";
import { NextRequest } from "next/server";

export async function GET() {
  const nodes = await prisma.node.findMany({
    include: { nodeProfile: true },
    orderBy: { id: "asc" },
  });

  const nodesWithStatus = await Promise.all(
    nodes.map(async (node) => {
      const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000);
      const isOnline = node.lastSeenAt ? node.lastSeenAt > fiveMinAgo : false;

      // Latest readings
      const [latestEnergy, latestEnv, latestLight] = await Promise.all([
        prisma.energyReading.findFirst({
          where: { nodeId: node.id },
          orderBy: { recordedAt: "desc" },
        }),
        prisma.environmentReading.findFirst({
          where: { nodeId: node.id },
          orderBy: { recordedAt: "desc" },
        }),
        prisma.lightReading.findFirst({
          where: { nodeId: node.id },
          orderBy: { recordedAt: "desc" },
        }),
      ]);

      return {
        ...node,
        isOnline,
        currentPower: latestEnergy ? Number(latestEnergy.powerWatts) : null,
        currentTemp: latestEnv ? Number(latestEnv.temperature) : null,
        currentHumidity: latestEnv ? Number(latestEnv.humidity) : null,
        currentLux: latestLight ? Number(latestLight.lux) : null,
      };
    })
  );

  return Response.json(nodesWithStatus);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const node = await prisma.node.create({
    data: {
      nodeName: body.nodeName,
      location: body.location,
      description: body.description,
    },
  });

  if (body.profile) {
    await prisma.nodeProfile.create({
      data: {
        nodeId: node.id,
        ...body.profile,
      },
    });
  }

  return Response.json(node, { status: 201 });
}
