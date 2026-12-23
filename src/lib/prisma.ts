import { PrismaClient } from "@prisma/client";
import { pooledDatabaseUrl } from "@/lib/dbUrl";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function create() {
  const url = pooledDatabaseUrl();
  return new PrismaClient({
    ...(url ? { datasources: { db: { url } } } : {}),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"]
  });
}

export const prisma = globalForPrisma.prisma ?? create();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
