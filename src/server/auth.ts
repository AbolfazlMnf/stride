import "server-only";
import { PrismaAdapter } from "@auth/prisma-adapter";
import NextAuth, { type DefaultSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { getPrisma } from "@/server/db";
import { requireServerEnv } from "@/server/env";
import { credentials } from "@/modules/accounts/schemas";
import { authenticate } from "@/modules/accounts/services/accounts";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & { id: string };
  }
}

export const { auth, handlers, signIn, signOut } = NextAuth(async () => ({
  secret: requireServerEnv("AUTH_SECRET"),
  pages: { signIn: "/login" },
  adapter: PrismaAdapter(getPrisma()),
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  providers: [
    Credentials({
      credentials: { email: { type: "email" }, password: { type: "password" } },
      authorize(input) {
        const parsed = credentials.safeParse(input);
        return parsed.success ? authenticate(parsed.data) : null;
      },
    }),
  ],
  callbacks: {
    session({ session, token }) {
      session.user.id = token.sub ?? "";
      return session;
    },
  },
}));
