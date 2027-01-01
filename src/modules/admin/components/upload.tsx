"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";

export function Upload({ productId, position }: { productId: string; position: number }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setError("");
    setPending(true);
    try {
      const response = await fetch("/api/store/admin/images", { method: "POST", body: new FormData(form) });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        setError(result?.error ?? "Upload failed.");
        return;
      }
      form.reset();
      router.refresh();
    } catch {
      setError("Upload failed. Try again.");
    } finally {
      setPending(false);
    }
  }
  return <form onSubmit={submit} className="fields">
    <input type="hidden" name="productId" value={productId} />
    <input type="hidden" name="position" value={position} />
    <label className="admin-upload">+ ADD IMAGES <small>JPG / PNG / WebP</small>
      <input type="file" name="file" required accept="image/jpeg,image/png,image/webp" /></label>
    <label className="store-field"><span>IMAGE DESCRIPTION</span><input name="alt" required maxLength={250} /></label>
    {error && <p role="alert" className="form-error">{error}</p>}
    <button className="store-button secondary" disabled={pending}>{pending ? "UPLOADING…" : "UPLOAD IMAGE"}</button>
  </form>;
}
