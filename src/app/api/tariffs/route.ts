import { prisma } from "@/lib/db";
import { NextRequest } from "next/server";

export async function GET() {
  const now = new Date();

  const tariffs = await prisma.electricityTariff.findMany({
    where: {
      effectiveFrom: { lte: now },
      OR: [{ effectiveTo: null }, { effectiveTo: { gte: now } }],
    },
    orderBy: [{ tariffType: "asc" }, { tierName: "asc" }],
  });

  // Structure the response
  const baseTiers = tariffs
    .filter((t) => t.tariffType === "base_tier")
    .map((t) => ({
      tierName: t.tierName,
      rate: Number(t.ratePerUnit),
    }));

  const ft = tariffs.find((t) => t.tariffType === "ft");
  const serviceCharge = tariffs.find((t) => t.tariffType === "service_charge");

  return Response.json({
    baseTiers,
    ftRate: ft ? Number(ft.ratePerUnit) : 9.72,
    ftPeriod: ft
      ? { from: ft.effectiveFrom, to: ft.effectiveTo }
      : null,
    serviceCharge: serviceCharge ? Number(serviceCharge.ratePerUnit) : 33.29,
    sources: tariffs
      .filter((t) => t.sourceName)
      .map((t) => ({ name: t.sourceName, url: t.sourceUrl }))
      .filter(
        (s, i, arr) => arr.findIndex((x) => x.name === s.name) === i
      ),
  });
}

export async function PUT(request: NextRequest) {
  const body = await request.json();

  // Update base tiers
  if (body.baseTiers) {
    for (const tier of body.baseTiers) {
      await prisma.electricityTariff.upsert({
        where: {
          id: tier.id || 0,
        },
        update: {
          ratePerUnit: tier.rate,
          effectiveFrom: new Date(body.effectiveFrom || Date.now()),
          effectiveTo: body.effectiveTo ? new Date(body.effectiveTo) : null,
          sourceName: body.sourceName || "PEA ประเภท 2 แรงดันต่ำ",
          sourceUrl: body.sourceUrl,
          updatedBy: body.updatedBy,
        },
        create: {
          tariffType: "base_tier",
          tierName: tier.tierName,
          ratePerUnit: tier.rate,
          effectiveFrom: new Date(body.effectiveFrom || Date.now()),
          effectiveTo: body.effectiveTo ? new Date(body.effectiveTo) : null,
          sourceName: body.sourceName || "PEA ประเภท 2 แรงดันต่ำ",
          sourceUrl: body.sourceUrl,
          updatedBy: body.updatedBy,
        },
      });
    }
  }

  // Update Ft
  if (body.ftRate !== undefined) {
    await prisma.electricityTariff.create({
      data: {
        tariffType: "ft",
        tierName: "ft",
        ratePerUnit: body.ftRate,
        effectiveFrom: new Date(body.ftEffectiveFrom || Date.now()),
        effectiveTo: body.ftEffectiveTo
          ? new Date(body.ftEffectiveTo)
          : null,
        sourceName: "กกพ. (ERC)",
        sourceUrl: body.ftSourceUrl,
        updatedBy: body.updatedBy,
      },
    });
  }

  return Response.json({ success: true });
}
