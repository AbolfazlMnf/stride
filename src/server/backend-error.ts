import "server-only";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";

export class BackendError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
  }
}

export function publicError(error: unknown) {
  if (error instanceof BackendError) return { status: error.status, error: error.message };
  if (error instanceof z.ZodError) return { status: 400, error: "Invalid input", fields: z.flattenError(error).fieldErrors };
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2025") return { status: 404, error: "Resource not found" };
    if (["P2002", "P2003", "P2014", "P2034"].includes(error.code)) {
      return { status: 409, error: "The operation conflicts with existing data. Refresh and try again." };
    }
  }
  if (error instanceof Error) {
    const code = error instanceof Prisma.PrismaClientKnownRequestError ? error.code : undefined;
    console.error("STRIDE backend error", error.name, code ?? "");
  }
  return { status: 500, error: "The operation could not be completed" };
}
