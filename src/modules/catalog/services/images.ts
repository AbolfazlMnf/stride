import "server-only";
import { randomUUID } from "node:crypto";
import { del, put } from "@vercel/blob";
import { z } from "zod";
import { BackendError } from "@/server/backend-error";
import { requireServerEnv } from "@/server/env";
import { id } from "@/server/operation";
import { catalog } from "../repositories/catalog";

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
export const imageFields = z.object({
  productId: id,
  alt: z.string().trim().min(1).max(250),
  position: z.string().regex(/^\d{1,4}$/).transform(Number),
  file: z.instanceof(File).refine((file) => file.size > 0 && file.size <= MAX_IMAGE_BYTES, "Image must be at most 4 MiB"),
});

export async function uploadImage(input: z.infer<typeof imageFields>) {
  const bytes = Buffer.from(await input.file.slice(0, 12).arrayBuffer());
  const type = [
    { ext: "jpg", mime: "image/jpeg", valid: bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255])) },
    { ext: "png", mime: "image/png", valid: bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) },
    { ext: "webp", mime: "image/webp", valid: bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP" },
  ].find((format) => format.valid && format.mime === input.file.type);
  if (!type) throw new BackendError(400, "Upload a JPEG, PNG, or WebP image");

  await catalog.productExists(input.productId);
  const token = requireServerEnv("BLOB_READ_WRITE_TOKEN");
  const image = await put("products/" + randomUUID() + "." + type.ext, input.file, {
    access: "public", contentType: type.mime, token, allowOverwrite: false,
  });
  try {
    return await catalog.addImage({
      productId: input.productId, url: image.url, position: input.position, alt: input.alt,
    });
  } catch (error) {
    await del(image.url, { token }).catch(() => undefined);
    throw error;
  }
}
