"use server";

import { revalidatePath } from "next/cache";
import { ALL_PRODUCTS } from "@/config/scope";
import { fail, ok, type ActionState } from "@/lib/action-state";
import { guarded, NOT_ALLOWED } from "@/server/actions/guarded";
import { getProduct } from "@/server/products/products.service";
import { writeScopeCookie } from "@/server/products/scope-cookie";
import { can } from "@/server/rbac/access";

export async function selectScope(key: string): Promise<ActionState> {
  return guarded({}, async ({ admin }) => {
    if (key !== ALL_PRODUCTS) {
      const product = await getProduct(key);
      if (!product || !can(admin.access, "products:read", key)) return fail(NOT_ALLOWED);
    }
    await writeScopeCookie(key);
    revalidatePath("/", "layout");
    return ok("Product changed.");
  });
}
