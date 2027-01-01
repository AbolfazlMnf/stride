"use server";

import { z } from "zod";
import { AuthError } from "next-auth";
import { credentials } from "@/modules/accounts/schemas";
import { signIn, signOut } from "@/server/auth";
import { publicError } from "@/server/backend-error";
import { operations, type OperationName } from "@/server/operations";

export async function runCommerceAction(name: OperationName, input: unknown = {}) {
  try {
    if (typeof name !== "string" || !Object.hasOwn(operations, name)) {
      return { ok: false as const, status: 404, error: "Operation not found" };
    }
    return { ok: true as const, data: await operations[name](input) };
  } catch (error) {
    return { ok: false as const, ...publicError(error) };
  }
}

export async function loginAction(form: FormData) {
  try {
    const { email, password } = credentials.parse({ email: form.get("email"), password: form.get("password") });
    await signIn("credentials", { email, password, redirect: false });
    return { ok: true as const };
  } catch (error) {
    if (error instanceof AuthError) return { ok: false as const, status: 401, error: "Unable to sign in" };
    if (error instanceof z.ZodError) return { ok: false as const, ...publicError(error) };
    return { ok: false as const, status: 500, error: "Unable to sign in" };
  }
}

export async function logoutAction() {
  await signOut({ redirect: false });
  return { ok: true as const };
}
