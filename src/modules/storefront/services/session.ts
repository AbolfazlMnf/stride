import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/server/auth";

export const storefrontSession = cache(auth);

export async function customerSession(returnTo: string) {
  const session = await storefrontSession();
  if (!session?.user?.id) redirect("/login?next=" + encodeURIComponent(returnTo));
  return session.user;
}
