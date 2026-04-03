import { NextResponse } from "next/server";
import { getServerAuth } from "@/lib/auth";

export async function GET() {
  const session = await getServerAuth();

  if (!session?.user) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  return NextResponse.json({
    authenticated: true,
    user: {
      id: session.user.id,
      username: session.user.username,
      displayName: session.user.name,
      role: session.user.role,
    },
  });
}
