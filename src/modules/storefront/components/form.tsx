"use client";

import { useActionState } from "react";
import type { ReactNode } from "react";
import { StoreButton } from "@/components/ui/store-button";

export type FormResult = { error?: string; message?: string };
type FormAction = (state: FormResult, form: FormData) => Promise<FormResult>;

export function StoreForm({ action, children, label, variant = "", className, disabled = false }: {
  action: FormAction; children?: ReactNode; label: ReactNode; variant?: string; className?: string; disabled?: boolean;
}) {
  const [state, dispatch, pending] = useActionState(action, {});
  return (
    <form action={dispatch} className={className}>
      {children}
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      {state.message && <p className="form-success" role="status">{state.message}</p>}
      <StoreButton className={variant} disabled={disabled || pending} aria-busy={pending}>{pending ? "PLEASE WAIT…" : label}</StoreButton>
    </form>
  );
}
