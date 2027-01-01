import type { NextRequest } from "next/server";
import { imageFields, uploadImage } from "@/modules/catalog/services/images";
import { requireUser } from "@/server/authorization";
import { BackendError, publicError } from "@/server/backend-error";
import { operations, type OperationName } from "@/server/operations";

export const runtime = "nodejs";

const routes = new Map<string, OperationName>(Object.entries({
  "POST register": "register",
  "GET categories": "categories", "GET category": "category",
  "GET products": "products", "GET product": "product",
  "GET admin/products": "adminProducts", "GET admin/product": "adminProduct",
  "POST admin/categories": "createCategory", "PATCH admin/categories": "updateCategory", "DELETE admin/categories": "deleteCategory",
  "POST admin/products": "createProduct", "PATCH admin/products": "updateProduct", "DELETE admin/products": "deleteProduct",
  "POST admin/variants": "createVariant", "PATCH admin/variants": "updateVariant", "DELETE admin/variants": "deleteVariant",
  "DELETE admin/images": "deleteImage",
  "GET cart": "cart", "PUT cart/items": "setCartItem", "DELETE cart/items": "removeCartItem",
  "GET wishlist": "wishlist", "PUT wishlist": "addWishlist", "DELETE wishlist": "removeWishlist",
  "GET addresses": "addresses", "POST addresses": "createAddress", "PATCH addresses": "updateAddress", "DELETE addresses": "deleteAddress",
  "POST checkout": "checkout", "GET orders": "orders", "GET order": "order",
  "GET admin/orders": "adminOrders", "GET admin/order": "adminOrder", "PATCH admin/orders": "updateOrder",
  "GET admin/dashboard": "dashboard",
} satisfies Record<string, OperationName>));

const headers = { "Cache-Control": "no-store" };

function checkOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  const expected = new URL(request.nextUrl.origin);
  const host = request.headers.get("host");
  if (host) expected.host = host;
  if ((origin && origin !== expected.origin) || request.headers.get("sec-fetch-site") === "cross-site") {
    throw new BackendError(403, "Cross-origin mutations are forbidden");
  }
}

async function body(request: NextRequest) {
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    throw new BackendError(415, "Expected application/json");
  }
  if (!request.body) throw new BackendError(400, "Expected a JSON body");
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let content = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 64 * 1024) {
      await reader.cancel();
      throw new BackendError(413, "Request body is too large");
    }
    content += decoder.decode(value, { stream: true });
  }
  try {
    return JSON.parse(content + decoder.decode()) as unknown;
  } catch {
    throw new BackendError(400, "Malformed JSON");
  }
}

async function handle(request: NextRequest, context: { params: Promise<{ resource: string[] }> }) {
  try {
    const { resource } = await context.params;
    const key = request.method + " " + resource.join("/");
    if (request.method !== "GET") checkOrigin(request);
    if (key === "POST admin/images") {
      await requireUser(true);
      const contentType = request.headers.get("content-type") ?? "";
      if (!contentType.startsWith("multipart/form-data;")) throw new BackendError(415, "Expected multipart/form-data");
      const maxBytes = 4 * 1024 * 1024 + 32 * 1024;
      const reader = request.body?.getReader();
      if (!reader) throw new BackendError(400, "Expected multipart body");
      let size = 0;
      const chunks: Uint8Array[] = [];
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > maxBytes) {
          await reader.cancel();
          throw new BackendError(413, "Upload is too large");
        }
        chunks.push(value);
      }
      let form: FormData;
      try {
        form = await new Response(Buffer.concat(chunks), { headers: { "Content-Type": contentType } }).formData();
      } catch {
        throw new BackendError(400, "Invalid multipart body");
      }
      const data = await uploadImage(imageFields.parse(Object.fromEntries(form)));
      return Response.json({ data }, { status: 201, headers });
    }
    const name = routes.get(key);
    if (!name) throw new BackendError(404, "Endpoint not found");
    const input = request.method === "GET" ? Object.fromEntries(request.nextUrl.searchParams) : await body(request);
    const data = await operations[name](input);
    return Response.json({ data }, { status: request.method === "POST" ? 201 : 200, headers });
  } catch (error) {
    const { status, ...result } = publicError(error);
    return Response.json(result, { status, headers });
  }
}

export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE };
