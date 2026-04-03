import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import bcrypt from "bcryptjs";

const adapter = new PrismaMariaDb({
  host: "localhost",
  port: 3306,
  user: "gfm_iot_user",
  password: "gfm_iot_2569",
  database: "GFM_IoT_farm",
  connectionLimit: 5,
});
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database...");

  // ─── Users ───
  const adminHash = await bcrypt.hash("admin1234", 10);
  const viewerHash = await bcrypt.hash("viewer1234", 10);

  const admin = await prisma.user.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username: "admin",
      passwordHash: adminHash,
      displayName: "ผู้ดูแลระบบ",
      role: "admin",
    },
  });

  const viewer = await prisma.user.upsert({
    where: { username: "farmer01" },
    update: {},
    create: {
      username: "farmer01",
      passwordHash: viewerHash,
      displayName: "เกษตรกร 01",
      role: "viewer",
    },
  });

  console.log("Users created:", admin.id, viewer.id);

  // ─── Nodes (5 nodes) ───
  const nodesData = [
    { nodeName: "Node-01 โรงเรือน A", location: "โรงเรือน A ทิศเหนือ" },
    { nodeName: "Node-02 โรงเรือน B", location: "โรงเรือน B ทิศตะวันออก" },
    { nodeName: "Node-03 โรงเรือน C", location: "โรงเรือน C กลาง" },
    { nodeName: "Node-04 โรงเรือน D", location: "โรงเรือน D ทิศใต้" },
    { nodeName: "Node-05 โรงเรือน E", location: "โรงเรือน E ทิศตะวันตก" },
  ];

  const nodes = [];
  for (const nd of nodesData) {
    const node = await prisma.node.upsert({
      where: { id: nodes.length + 1 },
      update: {},
      create: {
        nodeName: nd.nodeName,
        location: nd.location,
        isActive: true,
        lastSeenAt: new Date(),
      },
    });
    nodes.push(node);
  }
  console.log("Nodes created:", nodes.length);

  // ─── Node Profiles ───
  const profiles = [
    { nodeId: 1, floorAreaM2: 120, capacityBirds: 500, ventilationType: "พัดลม 4 ตัว + cooling pad", birdBreed: "Hy-Line Brown", birdAgeWeeks: 28 },
    { nodeId: 2, floorAreaM2: 100, capacityBirds: 400, ventilationType: "พัดลม 3 ตัว", birdBreed: "Hy-Line Brown", birdAgeWeeks: 32 },
    { nodeId: 3, floorAreaM2: 150, capacityBirds: 600, ventilationType: "พัดลม 6 ตัว + cooling pad", birdBreed: "ISA Brown", birdAgeWeeks: 24 },
    { nodeId: 4, floorAreaM2: 80, capacityBirds: 350, ventilationType: "พัดลม 2 ตัว", birdBreed: "Lohmann Brown", birdAgeWeeks: 36 },
    { nodeId: 5, floorAreaM2: 110, capacityBirds: 450, ventilationType: "พัดลม 4 ตัว", birdBreed: "ISA Brown", birdAgeWeeks: 20 },
  ];

  for (const p of profiles) {
    await prisma.nodeProfile.upsert({
      where: { nodeId: p.nodeId },
      update: {},
      create: {
        nodeId: p.nodeId,
        floorAreaM2: p.floorAreaM2,
        capacityBirds: p.capacityBirds,
        ventilationType: p.ventilationType,
        lightProgram: "16L:8D",
        lightOnTime: "04:00",
        lightOffTime: "20:00",
        groupType: "observation",
        birdBreed: p.birdBreed,
        birdAgeWeeks: p.birdAgeWeeks,
      },
    });
  }
  console.log("Node profiles created");

  // ─── Research Period ───
  await prisma.researchPeriod.create({
    data: {
      periodName: "Pilot",
      startDate: new Date("2026-04-01"),
      endDate: new Date("2026-04-14"),
      isActive: true,
      notes: "ช่วง pilot ทดสอบระบบ",
    },
  });
  console.log("Research period created");

  // ─── Alert Thresholds (defaults) ───
  const thresholds = [
    { metricName: "thi" as const, minValue: null, maxValue: 74 },
    { metricName: "temperature" as const, minValue: 20, maxValue: 27 },
    { metricName: "humidity" as const, minValue: 60, maxValue: 70 },
    { metricName: "lux" as const, minValue: 15, maxValue: 20 },
    { metricName: "power_watts" as const, minValue: 0, maxValue: 5000 },
  ];

  for (const t of thresholds) {
    await prisma.alertThreshold.create({
      data: {
        nodeId: null, // applies to all nodes
        metricName: t.metricName,
        minValue: t.minValue,
        maxValue: t.maxValue,
        isActive: true,
      },
    });
  }
  console.log("Alert thresholds created");

  // ─── Electricity Tariffs ───
  const tariffs = [
    { tariffType: "base_tier" as const, tierName: "1-150", ratePerUnit: 3.2484 },
    { tariffType: "base_tier" as const, tierName: "151-400", ratePerUnit: 4.2218 },
    { tariffType: "base_tier" as const, tierName: "401+", ratePerUnit: 4.4217 },
    { tariffType: "ft" as const, tierName: "ft", ratePerUnit: 9.72 },
    { tariffType: "service_charge" as const, tierName: "service", ratePerUnit: 33.29 },
  ];

  for (const t of tariffs) {
    await prisma.electricityTariff.create({
      data: {
        tariffType: t.tariffType,
        tierName: t.tierName,
        ratePerUnit: t.ratePerUnit,
        effectiveFrom: new Date("2026-01-01"),
        effectiveTo: t.tariffType === "ft" ? new Date("2026-04-30") : null,
        sourceName: t.tariffType === "ft" ? "กกพ. (ERC)" : "PEA ประเภท 2 แรงดันต่ำ",
        updatedBy: admin.id,
      },
    });
  }
  console.log("Electricity tariffs created");

  // ─── Sample Sensor Data (last 7 days) ───
  console.log("Generating sample sensor data (7 days)...");
  const now = new Date();

  for (let day = 6; day >= 0; day--) {
    const date = new Date(now);
    date.setDate(date.getDate() - day);

    for (const node of nodes) {
      // Generate readings every 30 minutes (simplified for seed)
      for (let hour = 0; hour < 24; hour++) {
        for (let min = 0; min < 60; min += 30) {
          const recordedAt = new Date(date);
          recordedAt.setHours(hour, min, 0, 0);
          if (recordedAt > now) continue;

          // Temperature varies by time of day (hotter midday)
          const baseTemp = 26 + node.id * 0.5; // slight variation per node
          const hourFactor = Math.sin(((hour - 6) / 24) * Math.PI * 2) * 5;
          const temp = baseTemp + hourFactor + (Math.random() - 0.5) * 2;

          // Humidity inversely related to temperature
          const baseRH = 68 - node.id;
          const rh = baseRH - hourFactor * 1.5 + (Math.random() - 0.5) * 5;

          // Power: higher during hot hours (fans running)
          const basePower = 200 + node.id * 50;
          const powerFactor = temp > 28 ? 2.5 : temp > 26 ? 1.5 : 1;
          const power = basePower * powerFactor + (Math.random() - 0.5) * 100;

          // Light: on from 04:00-20:00
          const isLightOn = hour >= 4 && hour < 20;
          const lux = isLightOn ? 16 + (Math.random() - 0.5) * 4 : Math.random() * 2;

          // Energy (cumulative kWh for the day)
          const energyKwh = (power / 1000) * (hour + min / 60);

          await prisma.environmentReading.create({
            data: {
              nodeId: node.id,
              temperature: Math.round(temp * 100) / 100,
              humidity: Math.round(Math.max(40, Math.min(90, rh)) * 100) / 100,
              heatIndex: Math.round((temp + 0.5) * 100) / 100,
              recordedAt,
            },
          });

          await prisma.energyReading.create({
            data: {
              nodeId: node.id,
              currentAmps: Math.round((power / 220) * 1000) / 1000,
              powerWatts: Math.round(Math.max(0, power) * 100) / 100,
              energyKwh: Math.round(Math.max(0, energyKwh) * 10000) / 10000,
              voltage: 220,
              recordedAt,
            },
          });

          await prisma.lightReading.create({
            data: {
              nodeId: node.id,
              lux: Math.round(Math.max(0, lux) * 100) / 100,
              recordedAt,
            },
          });
        }
      }

      // Daily production data
      const prodDate = new Date(date);
      prodDate.setHours(0, 0, 0, 0);
      if (prodDate <= now) {
        const profile = profiles.find((p) => p.nodeId === node.id)!;
        const birds = profile.capacityBirds;
        // Production rate varies by node age and random
        const baseRate = 0.85 - (profile.birdAgeWeeks - 24) * 0.003;
        const rate = baseRate + (Math.random() - 0.5) * 0.08;
        const eggs = Math.round(birds * Math.max(0.6, Math.min(0.95, rate)));

        await prisma.productionRecord.upsert({
          where: {
            nodeId_recordDate: { nodeId: node.id, recordDate: prodDate },
          },
          update: {},
          create: {
            nodeId: node.id,
            recordDate: prodDate,
            totalBirds: birds,
            eggsCollected: eggs,
            brokenEggs: Math.floor(Math.random() * 15),
            deadBirds: Math.random() > 0.8 ? 1 : 0,
            feedKg: Math.round(birds * 0.115 * 100) / 100,
            waterLiters: Math.round(birds * 0.25 * 100) / 100,
            notes: day === 0 ? "อากาศร้อนจัดช่วงบ่าย" : null,
            recordedBy: viewer.id,
          },
        });
      }
    }
    console.log(`Day -${day} done`);
  }

  // ─── Sample Alerts ───
  await prisma.alert.createMany({
    data: [
      {
        nodeId: 3,
        metricType: "thi",
        thresholdValue: 84,
        actualValue: 85.2,
        severity: "critical",
        isRead: false,
      },
      {
        nodeId: 1,
        metricType: "thi",
        thresholdValue: 79,
        actualValue: 80.1,
        severity: "warning",
        isRead: false,
      },
      {
        nodeId: 2,
        metricType: "lux",
        thresholdValue: 15,
        actualValue: 8.5,
        severity: "warning",
        isRead: true,
      },
    ],
  });
  console.log("Sample alerts created");

  console.log("Seed completed!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
