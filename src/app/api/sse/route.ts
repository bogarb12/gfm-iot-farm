import { prisma } from "@/lib/db";
import { calculateTHI, getTHILevel } from "@/lib/thi-calculator";

export const dynamic = "force-dynamic";

export async function GET() {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const sendEvent = (data: unknown) => {
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify(data)}\n\n`)
        );
      };

      const fetchAndSend = async () => {
        try {
          const nodes = await prisma.node.findMany({
            where: { isActive: true },
            select: { id: true, nodeName: true, lastSeenAt: true },
          });

          const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000);

          const nodesData = await Promise.all(
            nodes.map(async (node) => {
              const [energy, env, light] = await Promise.all([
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

              const temp = env ? Number(env.temperature) : null;
              const rh = env ? Number(env.humidity) : null;
              const thi = temp !== null && rh !== null ? calculateTHI(temp, rh) : null;

              return {
                nodeId: node.id,
                nodeName: node.nodeName,
                isOnline: node.lastSeenAt ? node.lastSeenAt > fiveMinAgo : false,
                power: energy ? Number(energy.powerWatts) : null,
                temperature: temp,
                humidity: rh,
                lux: light ? Number(light.lux) : null,
                thi: thi ? Math.round(thi * 10) / 10 : null,
                thiLevel: thi ? getTHILevel(thi) : null,
              };
            })
          );

          // Calculate averages
          const validTHI = nodesData.filter((n) => n.thi !== null);
          const avgTHI =
            validTHI.length > 0
              ? Math.round(
                  (validTHI.reduce((s, n) => s + (n.thi || 0), 0) /
                    validTHI.length) *
                    10
                ) / 10
              : null;

          sendEvent({
            type: "update",
            timestamp: new Date().toISOString(),
            avgTHI,
            avgTHILevel: avgTHI ? getTHILevel(avgTHI) : null,
            nodes: nodesData,
          });
        } catch (error) {
          console.error("SSE fetch error:", error);
        }
      };

      // Send initial data
      await fetchAndSend();

      // Send updates every 5 seconds
      const interval = setInterval(fetchAndSend, 5000);

      // Cleanup
      const cleanup = () => {
        clearInterval(interval);
      };

      // Handle client disconnect via abort signal
      request: {
        // The stream will be closed when the client disconnects
      }

      // Store cleanup for when stream is cancelled
      (controller as unknown as { _cleanup: () => void })._cleanup = cleanup;
    },
    cancel() {
      // Client disconnected
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
