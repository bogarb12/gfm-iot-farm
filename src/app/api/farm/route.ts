import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const rows = await prisma.farmSetting.findMany();
    const settings: Record<string, string> = {};
    for (const row of rows) {
      settings[row.key] = row.value;
    }
    return Response.json(settings);
  } catch (error) {
    console.error("GET /api/farm error:", error);
    return Response.json(
      { error: "ไม่สามารถโหลดข้อมูลฟาร์มได้" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = (await request.json()) as Record<string, string>;

    // Upsert each key-value pair
    const operations = Object.entries(body).map(([key, value]) =>
      prisma.farmSetting.upsert({
        where: { key },
        update: { value: String(value) },
        create: { key, value: String(value) },
      })
    );

    await Promise.all(operations);

    return Response.json({ success: true });
  } catch (error) {
    console.error("PUT /api/farm error:", error);
    return Response.json(
      { error: "ไม่สามารถบันทึกข้อมูลฟาร์มได้" },
      { status: 500 }
    );
  }
}
