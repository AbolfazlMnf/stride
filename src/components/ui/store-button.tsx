import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function ButtonLink({ className, ...props }: ComponentProps<typeof Link>) {
  return <Link {...props} className={cn("store-button", className)} />;
}

export function StoreButton({ className, type = "submit", ...props }: ComponentProps<"button">) {
  return <button {...props} type={type} className={cn("store-button", className)} />;
}
