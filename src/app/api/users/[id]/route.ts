import { getServerAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerAuth();

  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const userId = parseInt(id, 10);

  if (isNaN(userId)) {
    return Response.json({ error: "Invalid user ID" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      username: true,
      displayName: true,
      role: true,
      createdAt: true,
      userNodes: { select: { nodeId: true } },
    },
  });

  if (!user) {
    return Response.json({ error: "User not found" }, { status: 404 });
  }

  return Response.json({
    ...user,
    nodeIds: user.userNodes.map((un) => un.nodeId),
    userNodes: undefined,
  });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerAuth();

  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const userId = parseInt(id, 10);

  if (isNaN(userId)) {
    return Response.json({ error: "Invalid user ID" }, { status: 400 });
  }

  const isSelf = parseInt(session.user.id, 10) === userId;
  const isAdmin = session.user.role === "admin";

  if (!isAdmin && !isSelf) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const existing = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!existing) {
    return Response.json({ error: "User not found" }, { status: 404 });
  }

  const body = await request.json();
  const { displayName, role, lineToken, nodeIds } = body;

  const data: Record<string, unknown> = {};

  if (displayName !== undefined) {
    data.displayName = displayName;
  }

  if (role !== undefined) {
    if (!isAdmin) {
      return Response.json(
        { error: "Only admins can change roles" },
        { status: 403 }
      );
    }
    data.role = role === "admin" ? "admin" : "viewer";
  }

  if (lineToken !== undefined) {
    data.lineToken = lineToken;
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data,
    select: {
      id: true,
      username: true,
      displayName: true,
      role: true,
      createdAt: true,
      userNodes: { select: { nodeId: true } },
    },
  });

  // Update node assignments if provided (admin only)
  if (Array.isArray(nodeIds) && isAdmin) {
    // Delete existing assignments
    await prisma.userNode.deleteMany({ where: { userId } });
    // Create new assignments
    if (nodeIds.length > 0) {
      await prisma.userNode.createMany({
        data: nodeIds.map((nid: number) => ({ userId, nodeId: nid })),
      });
    }
    // Re-fetch to get updated nodeIds
    const updated = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        displayName: true,
        role: true,
        createdAt: true,
        userNodes: { select: { nodeId: true } },
      },
    });
    return Response.json({
      ...updated,
      nodeIds: updated!.userNodes.map((un) => un.nodeId),
      userNodes: undefined,
    });
  }

  return Response.json({
    ...user,
    nodeIds: user.userNodes.map((un) => un.nodeId),
    userNodes: undefined,
  });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerAuth();

  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (session.user.role !== "admin") {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const userId = parseInt(id, 10);

  if (isNaN(userId)) {
    return Response.json({ error: "Invalid user ID" }, { status: 400 });
  }

  if (parseInt(session.user.id, 10) === userId) {
    return Response.json(
      { error: "Cannot delete your own account" },
      { status: 403 }
    );
  }

  const existing = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!existing) {
    return Response.json({ error: "User not found" }, { status: 404 });
  }

  await prisma.user.delete({ where: { id: userId } });

  return Response.json({ message: "User deleted" });
}
