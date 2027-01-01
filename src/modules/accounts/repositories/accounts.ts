import "server-only";
import { getPrisma } from "@/server/db";

export function readProfile(id: string) {
  return getPrisma().user.findUniqueOrThrow({ where: { id }, select: { id: true, name: true, email: true, phone: true } });
}

export function updateProfile(id: string, data: { name: string; email: string; phone: string | null }) {
  return getPrisma().$transaction(async (tx) => {
    const existing = await tx.user.findUniqueOrThrow({ where: { id }, select: { email: true } });
    await tx.user.update({
      where: { id }, data: { ...data, emailVerified: existing.email === data.email ? undefined : null },
    });
  });
}

export function findCredentials(email: string) {
  return getPrisma().user.findUnique({
    where: { email },
    select: { id: true, email: true, name: true, passwordHash: true },
  });
}

export function createCustomer(data: { email: string; name: string; passwordHash: string }) {
  return getPrisma().user.create({ data, select: { id: true } });
}

export async function consumeAuthAttempt(key: string, limit: number) {
  const [row] = await getPrisma().$queryRaw<{ count: number }[]>`
    INSERT INTO "AuthAttempt" ("key", "window", "count")
    VALUES (${key}, CURRENT_TIMESTAMP, 1)
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "AuthAttempt"."window" <= CURRENT_TIMESTAMP - INTERVAL '15 minutes'
        THEN 1 ELSE LEAST("AuthAttempt"."count", ${limit}) + 1 END,
      "window" = CASE WHEN "AuthAttempt"."window" <= CURRENT_TIMESTAMP - INTERVAL '15 minutes'
        THEN CURRENT_TIMESTAMP ELSE "AuthAttempt"."window" END
    RETURNING "count"
  `;
  return row.count <= limit;
}
