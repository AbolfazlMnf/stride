import { AuthScreen } from "@/modules/storefront/components/auth-screen";
import type { Query } from "@/modules/storefront/services/catalog";

export default async function Login({ searchParams }: { searchParams: Promise<Query> }) {
  const { next } = await searchParams;
  return <AuthScreen register={false} next={typeof next === "string" ? next : undefined} />;
}
