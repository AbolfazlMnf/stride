import "server-only";
import { z } from "zod";
import { requireUser } from "./authorization";

export const id = z.string().trim().min(1).max(100);
export const page = z.coerce.number().int().min(1).max(1000).default(1);
export const pageSize = z.coerce.number().int().min(1).max(100).default(24);
export const empty = z.object({});

export function operation<T extends z.ZodType, R>(schema: T, access: "public" | "user" | "admin", execute: (input: z.output<T>, userId: string) => R) {
  return async (input: unknown) => {
    const user = access === "public" ? null : await requireUser(access === "admin");
    return execute(schema.parse(input), user?.id ?? "");
  };
}
