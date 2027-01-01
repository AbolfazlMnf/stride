import type { ComponentProps } from "react";

export function Field({ label, ...input }: ComponentProps<"input"> & { label: string }) {
  return <label className="store-field"><span>{label}</span><input {...input} /></label>;
}
