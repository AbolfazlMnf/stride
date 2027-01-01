import "server-only";
import { auth } from "@/server/auth";
import { BackendError } from "@/server/backend-error";
import { getPrisma } from "@/server/db";

export async function requireUser(admin = false) {
  const session = await auth();
  const id = session?.user?.id;
  if (!id) throw new BackendError(401, "Sign in required");
  const user = await getPrisma().user.findUnique({
    where: { id },
    select: { id: true, role: true },
  });
  if (!user) throw new BackendError(401, "Sign in required");
  if (admin && user.role !== "ADMIN") throw new BackendError(403, "Administrator access required");
  return user;
}
