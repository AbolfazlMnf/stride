import "server-only";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import type { z } from "zod";
import type { credentials, registration } from "../schemas";
import { consumeAuthAttempt, createCustomer, findCredentials } from "../repositories/accounts";
import { BackendError } from "@/server/backend-error";

const derive = promisify(scrypt);

async function gate(purpose: string, email: string, limit: number) {
  const key = createHash("sha256").update(purpose + ":" + email).digest("hex");
  return consumeAuthAttempt(key, limit);
}

export async function register(input: z.infer<typeof registration>) {
  if (!(await gate("register", input.email, 5))) {
    throw new BackendError(429, "Too many registration attempts. Try again later.");
  }
  const salt = randomBytes(16).toString("hex");
  const hash = (await derive(input.password, salt, 64)) as Buffer;
  return createCustomer({ email: input.email, name: input.name, passwordHash: salt + ":" + hash.toString("hex") });
}

export async function authenticate(input: z.infer<typeof credentials>) {
  if (!(await gate("login", input.email, 10))) return null;
  const user = await findCredentials(input.email);
  const [salt, stored] = (user?.passwordHash ?? "").split(":");
  const expected = stored ? Buffer.from(stored, "hex") : Buffer.alloc(64);
  const actual = (await derive(input.password, salt || "stride-unknown-account", 64)) as Buffer;
  if (!user?.passwordHash || expected.length !== actual.length || !timingSafeEqual(actual, expected)) return null;
  return { id: user.id, email: user.email, name: user.name };
}
