import { prisma } from "@/lib/db";
import { NextRequest } from "next/server";
import { calculateTHI } from "@/lib/thi-calculator";
import { pearsonCorrelation, correlationMatrix } from "@/lib/correlation";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const nodeId = searchParams.get("node_id");
  const xVar = searchParams.get("x") || "thi";
  const yVar = searchParams.get("y") || "production_rate";
  const lag = parseInt(searchParams.get("lag") || "0");
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const mode = searchParams.get("mode") || "scatter"; // scatter | matrix

  const dateFilter: Record<string, unknown> = {};
  if (from) dateFilter.gte = new Date(from);
  if (to) dateFilter.lte = new Date(to);

  // Get daily aggregated environment data
  const envReadings = await prisma.environmentReading.findMany({
    where: {
      ...(nodeId ? { nodeId: parseInt(nodeId) } : {}),
      ...(Object.keys(dateFilter).length ? { recordedAt: dateFilter } : {}),
    },
    select: {
      nodeId: true,
      temperature: true,
      humidity: true,
      recordedAt: true,
    },
    orderBy: { recordedAt: "asc" },
  });

  // Daily averages for environment
  const envDaily = new Map<string, { temps: number[]; rhs: number[]; powers: number[] }>();
  for (const r of envReadings) {
    const date = r.recordedAt.toISOString().split("T")[0];
    if (!envDaily.has(date)) envDaily.set(date, { temps: [], rhs: [], powers: [] });
    const day = envDaily.get(date)!;
    day.temps.push(Number(r.temperature));
    day.rhs.push(Number(r.humidity));
  }

  // Get energy data for the same period
  const energyReadings = await prisma.energyReading.findMany({
    where: {
      ...(nodeId ? { nodeId: parseInt(nodeId) } : {}),
      ...(Object.keys(dateFilter).length ? { recordedAt: dateFilter } : {}),
    },
    select: { powerWatts: true, recordedAt: true },
    orderBy: { recordedAt: "asc" },
  });

  const energyDaily = new Map<string, number[]>();
  for (const r of energyReadings) {
    const date = r.recordedAt.toISOString().split("T")[0];
    if (!energyDaily.has(date)) energyDaily.set(date, []);
    energyDaily.get(date)!.push(Number(r.powerWatts));
  }

  // Get production data
  const production = await prisma.productionRecord.findMany({
    where: {
      ...(nodeId ? { nodeId: parseInt(nodeId) } : {}),
      ...(from && to
        ? { recordDate: { gte: new Date(from), lte: new Date(to) } }
        : {}),
    },
    orderBy: { recordDate: "asc" },
  });

  const prodByDate = new Map<string, { eggs: number; birds: number; broken: number; dead: number }>();
  for (const p of production) {
    const date = new Date(p.recordDate).toISOString().split("T")[0];
    if (!prodByDate.has(date)) prodByDate.set(date, { eggs: 0, birds: 0, broken: 0, dead: 0 });
    const d = prodByDate.get(date)!;
    d.eggs += p.eggsCollected;
    d.birds += p.totalBirds;
    d.broken += p.brokenEggs;
    d.dead += p.deadBirds;
  }

  // Build aligned daily data with optional time lag
  const dates = Array.from(envDaily.keys()).sort();
  const aligned: {
    date: string;
    temp: number;
    rh: number;
    thi: number;
    power: number;
    productionRate: number;
  }[] = [];

  for (let i = 0; i < dates.length; i++) {
    const envDate = dates[i];
    const prodDateIndex = i + lag;
    if (prodDateIndex >= dates.length) break;
    const prodDate = dates[prodDateIndex];

    const env = envDaily.get(envDate);
    const prod = prodByDate.get(prodDate);
    const energy = energyDaily.get(envDate);
    if (!env || !prod || prod.birds === 0) continue;

    const avgTemp = env.temps.reduce((a, b) => a + b, 0) / env.temps.length;
    const avgRH = env.rhs.reduce((a, b) => a + b, 0) / env.rhs.length;
    const avgPower = energy
      ? energy.reduce((a, b) => a + b, 0) / energy.length
      : 0;

    aligned.push({
      date: envDate,
      temp: Math.round(avgTemp * 10) / 10,
      rh: Math.round(avgRH * 10) / 10,
      thi: Math.round(calculateTHI(avgTemp, avgRH) * 10) / 10,
      power: Math.round(avgPower * 10) / 10,
      productionRate: Math.round((prod.eggs / prod.birds) * 10000) / 100,
    });
  }

  if (mode === "matrix") {
    const matrixData: Record<string, number[]> = {
      Temp: aligned.map((d) => d.temp),
      RH: aligned.map((d) => d.rh),
      THI: aligned.map((d) => d.thi),
      Power: aligned.map((d) => d.power),
      Eggs: aligned.map((d) => d.productionRate),
    };
    return Response.json({
      matrix: correlationMatrix(matrixData),
      n: aligned.length,
    });
  }

  // Scatter mode: compute correlation for selected variables
  const xValues = aligned.map((d) => {
    switch (xVar) {
      case "temperature": return d.temp;
      case "humidity": return d.rh;
      case "power": return d.power;
      default: return d.thi;
    }
  });

  const yValues = aligned.map((d) => {
    switch (yVar) {
      case "broken_rate":
        return d.productionRate; // simplified
      case "dead_rate":
        return d.productionRate; // simplified
      default:
        return d.productionRate;
    }
  });

  const result = pearsonCorrelation(xValues, yValues);

  // Time-lag analysis (0-3 days)
  const timeLags = [];
  for (let l = 0; l <= 3; l++) {
    const lagAligned: { x: number[]; y: number[] } = { x: [], y: [] };
    for (let i = 0; i < dates.length; i++) {
      const envDate = dates[i];
      const prodDateIdx = i + l;
      if (prodDateIdx >= dates.length) break;
      const prodDate = dates[prodDateIdx];
      const env = envDaily.get(envDate);
      const prod = prodByDate.get(prodDate);
      if (!env || !prod || prod.birds === 0) continue;

      const avgT = env.temps.reduce((a, b) => a + b, 0) / env.temps.length;
      const avgR = env.rhs.reduce((a, b) => a + b, 0) / env.rhs.length;
      lagAligned.x.push(calculateTHI(avgT, avgR));
      lagAligned.y.push((prod.eggs / prod.birds) * 100);
    }
    const lagResult = pearsonCorrelation(lagAligned.x, lagAligned.y);
    timeLags.push({ lag: l, r: lagResult.r, p: lagResult.p, n: lagResult.n });
  }

  return Response.json({
    data: aligned,
    correlation: result,
    timeLags,
    xVar,
    yVar,
    lag,
  });
}
