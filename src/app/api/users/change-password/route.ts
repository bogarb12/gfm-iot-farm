import { getServerAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";

export async function POST(request: Request) {
  const session = await getServerAuth();

  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { currentPassword, newPassword } = body;

  if (!currentPassword || !newPassword) {
    return Response.json(
      { error: "Missing required fields: currentPassword, newPassword" },
      { status: 400 }
    );
  }

  if (newPassword.length < 6) {
    return Response.json(
      { error: "New password must be at least 6 characters" },
      { status: 400 }
    );
  }

  const userId = parseInt(session.user.id, 10);

  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    return Response.json({ error: "User not found" }, { status: 404 });
  }

  const isValid = await bcrypt.compare(currentPassword, user.passwordHash);

  if (!isValid) {
    return Response.json(
      { error: "Current password is incorrect" },
      { status: 401 }
    );
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);

  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash },
  });

  return Response.json({ message: "Password changed successfully" });
}
