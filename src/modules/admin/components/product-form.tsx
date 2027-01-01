"use client";

import { useActionState, type ReactNode } from "react";
import { StoreButton } from "@/components/ui/store-button";
import type { FormResult } from "@/modules/storefront/components/form";

export function ProductForm({ action, details, media, label, disabled }: {
  action: (state: FormResult, form: FormData) => Promise<FormResult>;
  details: ReactNode; media: ReactNode; label: string; disabled: boolean;
}) {
  const [state, dispatch, pending] = useActionState(action, {});
  return <form action={dispatch} className="admin-editor">
    <div className="white-panel fields">{details}</div>
    <div className="white-panel fields">{media}
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      <StoreButton disabled={disabled || pending}>{pending ? "PLEASE WAIT…" : label}</StoreButton>
      <StoreButton className="secondary" name="intent" value="draft" disabled={disabled || pending}>SAVE DRAFT</StoreButton>
    </div>
  </form>;
}
