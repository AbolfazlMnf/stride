import "server-only";
import { PrismaAdapter } from "@auth/prisma-adapter";
import NextAuth from "next-auth";
import { getPrisma } from "@/server/db";
import { requireServerEnv } from "@/server/env";

export const { auth, handlers, signIn, signOut } = NextAuth(async () => ({
  secret: requireServerEnv("AUTH_SECRET"),
  adapter: PrismaAdapter(getPrisma()),
  providers: [],
}));
