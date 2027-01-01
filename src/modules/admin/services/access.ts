import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { requireUser } from "@/server/authorization";
import { BackendError } from "@/server/backend-error";

export const adminAccess = cache(async () => {
  try {
    return await requireUser(true);
  } catch (error) {
    if (error instanceof BackendError && error.status === 401) redirect("/login?next=/admin");
    if (error instanceof BackendError && error.status === 403) redirect("/admin-access-denied");
    throw error;
  }
});
