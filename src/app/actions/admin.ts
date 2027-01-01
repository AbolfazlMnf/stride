"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/server/authorization";
import { publicError, BackendError } from "@/server/backend-error";
import { operations } from "@/server/operations";
import { product, variant } from "@/modules/catalog/schemas";
import { adjustInventory, createWithVariant } from "@/modules/admin/repositories/admin";
import type { FormResult } from "@/modules/storefront/components/form";

function minor(value: FormDataEntryValue | null, currency = "USD") {
  const digits = new Intl.NumberFormat("en-US", { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 2;
  const source = z.string().regex(/^\d{1,8}(?:\.\d{1,3})?$/).parse(value);
  const [whole, fraction = ""] = source.split(".");
  if (fraction.length > digits) throw new BackendError(400, "Price has too many decimal places for its currency");
  return Number(whole) * 10 ** digits + Number(fraction.padEnd(digits, "0"));
}

export async function saveProduct(id: string | null, _: FormResult, form: FormData): Promise<FormResult> {
  let slug: string | undefined;
  try {
    await requireUser(true);
    const status = form.get("intent") === "draft" ? "DRAFT" : form.get("status");
    const data = product.omit({ currency: true }).parse({
      slug: form.get("slug"), name: form.get("name"), brand: form.get("brand"),
      categoryId: form.get("categoryId"), description: form.get("description"), status,
    });
    if (id) {
      await operations.updateProduct({ id, data });
    } else {
      const currency = z.string().regex(/^[A-Z]{3}$/).parse(form.get("currency"));
      const initial = variant.parse({
        sku: form.get("sku"), size: form.get("size"), colorway: form.get("colorway"),
        priceMinor: minor(form.get("price"), currency), inventory: Number(form.get("inventory")),
      });
      await createWithVariant({ ...data, currency }, initial);
    }
    slug = data.slug;
  } catch (error) {
    return { error: publicError(error).error };
  }
  revalidatePath("/", "layout");
  redirect("/admin/products/" + encodeURIComponent(slug));
}

type Mutation = "createCategory" | "updateCategory" | "deleteCategory" | "deleteProduct" | "createVariant" | "updateVariant" | "deleteVariant" | "updateOrder" | "deleteImage" | "inventory";

export async function adminMutation(name: Mutation, id: string | null, _: FormResult, form: FormData): Promise<FormResult> {
  try {
    await requireUser(true);
    const category = () => ({ name: form.get("name"), slug: form.get("slug"), description: form.get("description") || null });
    const values = () => ({ sku: form.get("sku"), size: form.get("size"), colorway: form.get("colorway"),
      priceMinor: minor(form.get("price"), z.string().regex(/^[A-Z]{3}$/).parse(form.get("currency"))) });
    switch (name) {
      case "createCategory": await operations.createCategory(category()); break;
      case "updateCategory": await operations.updateCategory({ id, data: category() }); break;
      case "deleteCategory": await operations.deleteCategory({ id }); break;
      case "deleteProduct": await operations.deleteProduct({ id }); break;
      case "createVariant": await operations.createVariant({ productId: id, ...values(), inventory: Number(form.get("inventory")) }); break;
      case "updateVariant": await operations.updateVariant({ id, data: values() }); break;
      case "deleteVariant": await operations.deleteVariant({ id }); break;
      case "updateOrder": await operations.updateOrder({ id, status: form.get("status") }); break;
      case "deleteImage": await operations.deleteImage({ id }); break;
      case "inventory": {
        const quantity = z.coerce.number().int().min(0).max(1_000_000);
        const result = await adjustInventory(z.string().min(1).max(100).parse(id), quantity.parse(form.get("expected")), quantity.parse(form.get("inventory")));
        if (!result.count) throw new BackendError(409, "Stock changed. Refresh and try again.");
        break;
      }
      default: return { error: "Unknown admin operation." };
    }
  } catch (error) {
    return { error: publicError(error).error };
  }
  revalidatePath("/", "layout");
  if (name === "deleteProduct") redirect("/admin/products");
  return { message: "Changes saved." };
}
