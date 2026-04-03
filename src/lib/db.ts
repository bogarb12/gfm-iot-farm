import { PrismaClient } from "@/generated/prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient() {
  if (globalForPrisma.prisma) return globalForPrisma.prisma;

  const adapter = new PrismaMariaDb({
    host: "localhost",
    port: 3306,
    user: process.env.DB_USER || "gfm_iot_user",
    password: process.env.DB_PASSWORD || "gfm_iot_2569",
    database: process.env.DB_NAME || "GFM_IoT_farm",
    connectionLimit: 10,
  });

  const client = new PrismaClient({ adapter });
  if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = client;
  return client;
}

export const prisma = createPrismaClient();
