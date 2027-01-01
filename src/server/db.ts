import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { requireServerEnv } from "@/server/env";

const globalForPrisma = globalThis as typeof globalThis & {
  stridePrisma?: PrismaClient;
};

let prisma = globalForPrisma.stridePrisma;

export function getPrisma() {
  if (!prisma) {
    const adapter = new PrismaPg({
      connectionString: requireServerEnv("DATABASE_URL"),
    });
    prisma = new PrismaClient({ adapter });

    if (process.env.NODE_ENV !== "production") {
      globalForPrisma.stridePrisma = prisma;
    }
  }

  return prisma;
}
