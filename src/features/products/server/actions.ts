"use server";

import { revalidatePath } from "next/cache";
import { routes } from "@/config/site";
import { productsCopy } from "@/features/products/copy";
import { productSettingsSchema, productStatusSchema } from "@/features/products/schemas";
import { fail, ok, type ActionState } from "@/lib/action-state";
import { formValues, invalid } from "@/lib/validation";
import { actorOf, guarded } from "@/server/actions/guarded";
import { recordAudit } from "@/server/audit/record";
import { checkConnection } from "@/server/products/connection";
import { getProduct, setProductStatus, updateProductSettings } from "@/server/products/products.service";

function refresh(key: string) {
  revalidatePath(routes.products);
  revalidatePath(routes.product(key));
}

export async function saveProductSettings(key: string, _state: ActionState, formData: FormData): Promise<ActionState> {
  return guarded({ permission: "products:configure", product: key }, async ({ admin, context }) => {
    const product = await getProduct(key);
    if (!product) return fail(productsCopy.notFound);

    const parsed = productSettingsSchema.safeParse(formValues(formData, "description", "baseUrl", "healthPath"));
    if (!parsed.success) return invalid(parsed.error);

    await updateProductSettings(key, parsed.data);
    await recordAudit({
      actor: actorOf(admin),
      action: "product.updated",
      product: key,
      target: { kind: "product", id: key, label: product.name },
      before: { description: product.description, baseUrl: product.baseUrl, healthPath: product.healthPath },
      after: parsed.data,
      context,
    });
    refresh(key);
    return ok(productsCopy.saved);
  });
}

export async function testProductConnection(key: string): Promise<ActionState> {
  return guarded({ permission: "products:read", product: key }, async ({ admin }) => {
    const product = await getProduct(key);
    if (!product) return fail(productsCopy.notFound);
    const report = await checkConnection(product, admin);
    refresh(key);
    return report.ok ? ok(report.message) : fail(report.message);
  });
}

export async function changeProductStatus(key: string, _state: ActionState, formData: FormData): Promise<ActionState> {
  return guarded({ permission: "products:toggle", product: key, stepUp: true }, async ({ admin, context }) => {
    const product = await getProduct(key);
    if (!product) return fail(productsCopy.notFound);

    const parsed = productStatusSchema.safeParse(formValues(formData, "status"));
    if (!parsed.success) return invalid(parsed.error);
    if (parsed.data.status === product.status) return ok(productsCopy.statusChanged);

    await setProductStatus(key, parsed.data.status);
    await recordAudit({
      actor: actorOf(admin),
      action: "product.status_changed",
      product: key,
      target: { kind: "product", id: key, label: product.name },
      before: { status: product.status },
      after: { status: parsed.data.status },
      context,
    });
    refresh(key);
    return ok(productsCopy.statusChanged);
  });
}
