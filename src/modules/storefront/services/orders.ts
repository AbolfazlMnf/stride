import "server-only";
import { notFound } from "next/navigation";
import { operations } from "@/server/operations";
import { publicError } from "@/server/backend-error";
import { customerSession } from "./session";

export async function readOrder(id: string, returnTo: string) {
  await customerSession(returnTo);
  try {
    return await operations.order({ id });
  } catch (error) {
    const { status } = publicError(error);
    if (status === 404 || status === 400) notFound();
    throw error;
  }
}
