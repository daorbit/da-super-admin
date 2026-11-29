"use server";

import { revalidatePath } from "next/cache";
import { isCatalogProduct } from "@/config/catalog";
import { catalogCopy } from "@/features/catalog/copy";
import { planPriceSchema, promotionSchema } from "@/features/catalog/schemas";
import { catalogRoute } from "@/features/catalog/routes";
import { fail, ok, type ActionState } from "@/lib/action-state";
import { actorOf, guarded } from "@/server/actions/guarded";
import { parseForm } from "@/server/actions/product-mutation";
import { recordAudit } from "@/server/audit/record";
import { savePlanPrice, savePromotion, syncCatalogFx } from "@/server/catalog/catalog.service";

export async function savePlanPriceAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  const input = parseForm(planPriceSchema, formData);
  if (!input.ok) return input.state;
  const { productKey, planKey, priceINR } = input.data;

  return guarded({ permission: "plans:edit", product: productKey, stepUp: true }, async ({ admin, context }) => {
    const result = await savePlanPrice(productKey, planKey, priceINR, admin.email);
    if (!result) return fail(catalogCopy.planNotFound);
    if (!result.release) return ok(catalogCopy.priceUnchanged);

    await recordAudit({
      actor: actorOf(admin),
      action: "catalog.price_changed",
      product: productKey,
      target: { kind: "plan", id: planKey, label: planKey },
      before: result.before,
      after: { ...result.after, version: result.version, release: result.release.version },
      context,
    });
    revalidatePath(catalogRoute(productKey));
    return ok(catalogCopy.priceSaved(result.version));
  });
}

export async function savePromotionAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  const input = parseForm(promotionSchema, formData);
  if (!input.ok) return input.state;
  const { productKey, ...promotion } = input.data;

  return guarded({ permission: "promotions:edit", product: productKey, stepUp: true }, async ({ admin, context }) => {
    const result = await savePromotion(productKey, promotion, admin.email);
    await recordAudit({
      actor: actorOf(admin),
      action: "catalog.promotion_saved",
      product: productKey,
      target: { kind: "promotion", id: promotion.key, label: promotion.name },
      before: result.before ? { percentOff: result.before.value, startsAt: result.before.startsAt, endsAt: result.before.endsAt, status: result.before.status } : undefined,
      after: { ...promotion, release: result.release.version },
      context,
    });
    revalidatePath(catalogRoute(productKey));
    return ok(catalogCopy.offerSaved);
  });
}

export async function syncFxAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  const productKey = String(formData.get("productKey") ?? "");
  if (!isCatalogProduct(productKey)) return fail(catalogCopy.planNotFound);
  return guarded({ permission: "plans:publish", product: productKey, stepUp: true }, async ({ admin, context }) => {
    try {
      const result = await syncCatalogFx(admin.email);
      await recordAudit({
        actor: actorOf(admin),
        action: "catalog.fx_synced",
        product: productKey,
        target: { kind: "catalog", id: "all" },
        after: { rate: result.snapshot.rates.USD, changes: result.changes, releases: result.releases },
        context,
      });
      revalidatePath(catalogRoute(productKey));
      return ok(catalogCopy.repriced(result.changes.length));
    } catch (error) {
      const message = error instanceof Error ? error.message : "Exchange rate unavailable.";
      await recordAudit({ actor: actorOf(admin), action: "catalog.fx_synced", product: productKey, target: { kind: "catalog", id: "all" }, outcome: "failed", reason: message, context });
      return fail(message);
    }
  });
}
