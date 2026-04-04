import { getServerAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";

export async function GET() {
  const session = await getServerAuth();

  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (session.user.role !== "admin") {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const users = await prisma.user.findMany({
    select: {
      id: true,
      username: true,
      displayName: true,
      role: true,
      createdAt: true,
      userNodes: {
        select: { nodeId: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // Flatten userNodes to nodeIds array
  const result = users.map((u) => ({
    ...u,
    nodeIds: u.userNodes.map((un) => un.nodeId),
    userNodes: undefined,
  }));

  return Response.json(result);
}

export async function POST(request: Request) {
  const session = await getServerAuth();

  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (session.user.role !== "admin") {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const { username, password, displayName, role, nodeIds } = body;

  if (!username || !password || !displayName) {
    return Response.json(
      { error: "Missing required fields: username, password, displayName" },
      { status: 400 }
    );
  }

  const existing = await prisma.user.findUnique({
    where: { username },
  });

  if (existing) {
    return Response.json(
      { error: "Username already exists" },
      { status: 409 }
    );
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      username,
      passwordHash,
      displayName,
      role: role === "admin" ? "admin" : "viewer",
      ...(Array.isArray(nodeIds) && nodeIds.length > 0
        ? {
            userNodes: {
              create: nodeIds.map((nid: number) => ({ nodeId: nid })),
            },
          }
        : {}),
    },
    select: {
      id: true,
      username: true,
      displayName: true,
      role: true,
      createdAt: true,
      userNodes: { select: { nodeId: true } },
    },
  });

  return Response.json(
    { ...user, nodeIds: user.userNodes.map((un) => un.nodeId), userNodes: undefined },
    { status: 201 }
  );
}
