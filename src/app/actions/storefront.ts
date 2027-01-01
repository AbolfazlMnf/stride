"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { loginAction, logoutAction } from "./commerce";
import { operations } from "@/server/operations";
import { publicError } from "@/server/backend-error";
import { requireUser } from "@/server/authorization";
import { updateProfile } from "@/modules/accounts/repositories/accounts";
import type { FormResult } from "@/modules/storefront/components/form";

function internalDestination(value: FormDataEntryValue | null) {
  if (typeof value !== "string" || !value.startsWith("/") || /^\/[/\\]|[\\\x00-\x20]/.test(value)) return "/account";
  return value;
}

export async function authenticateForm(register: boolean, _: FormResult, form: FormData): Promise<FormResult> {
  if (register) {
    if (form.get("password") !== form.get("confirm")) return { error: "Passwords do not match." };
    try {
      await operations.register({ name: form.get("name"), email: form.get("email"), password: form.get("password") });
    } catch (error) {
      return { error: publicError(error).error };
    }
  }
  const result = await loginAction(form);
  if (!result.ok) return { error: register ? "Your account was created. Sign in to continue." : "Please check your email and password." };
  revalidatePath("/", "layout");
  redirect(internalDestination(form.get("next")));
}

export async function signOutForm() {
  await logoutAction();
  revalidatePath("/", "layout");
  redirect("/");
}

type Mutation = "setCartItem" | "addCartItem" | "removeCartItem" | "addWishlist" | "removeWishlist" | "createAddress" | "updateAddress" | "deleteAddress" | "checkout";

export async function storefrontMutation(name: Mutation, _: FormResult, form: FormData): Promise<FormResult> {
  let destination: string | undefined;
  try {
    const variantId = form.get("variantId");
    const productId = form.get("productId");
    const id = form.get("id");
    const address = () => ({
      name: form.get("name"), line1: form.get("line1"), line2: form.get("line2") || null,
      city: form.get("city"), region: form.get("region") || null, postalCode: form.get("postalCode"),
      country: form.get("country"),
    });
    switch (name) {
      case "setCartItem": await operations.setCartItem({ variantId, quantity: Number(form.get("quantity")) }); break;
      case "addCartItem": await operations.addCartItem({ variantId, quantity: Number(form.get("quantity")) }); break;
      case "removeCartItem": await operations.removeCartItem({ variantId }); break;
      case "addWishlist": await operations.addWishlist({ productId }); break;
      case "removeWishlist": await operations.removeWishlist({ productId }); break;
      case "createAddress": await operations.createAddress(address()); break;
      case "updateAddress": await operations.updateAddress({ id, data: address() }); break;
      case "deleteAddress": await operations.deleteAddress({ id }); break;
      case "checkout": {
        const order = await operations.checkout({ addressId: form.get("addressId") });
        destination = "/checkout/confirmation/" + encodeURIComponent(order.id);
        break;
      }
      default: return { error: "Unknown operation" };
    }
  } catch (error) {
    return { error: publicError(error).error };
  }
  revalidatePath("/", "layout");
  if (destination) redirect(destination);
  return { message: name === "setCartItem" || name === "addCartItem" ? "Bag updated." : name === "addWishlist" ? "Saved to your wishlist." : "Changes saved." };
}

export async function updateProfileForm(_: FormResult, form: FormData): Promise<FormResult> {
  try {
    const user = await requireUser();
    const data = z.object({
      name: z.string().trim().min(1).max(100),
      email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
      phone: z.string().trim().max(32).regex(/^[+0-9().\s-]*$/).transform(value => value || null),
    }).parse({ name: form.get("name"), email: form.get("email"), phone: form.get("phone") });
    await updateProfile(user.id, data);
  } catch (error) {
    return { error: publicError(error).error };
  }
  revalidatePath("/account", "layout");
  return { message: "Personal information saved." };
}
