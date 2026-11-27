"use server";

import type { PlatformPermission } from "@da-orbit/platform-connector";
import { revalidatePath } from "next/cache";
import type { z } from "zod";
import { routes } from "@/config/site";
import { customersCopy } from "@/features/customers/copy";
import { userAudienceSchema, userRoleSchema, userStatusSchema, userTargetSchema, workspaceTargetSchema } from "@/features/customers/schemas";
import { fail, ok, type ActionState } from "@/lib/action-state";
import { invalid } from "@/lib/validation";
import { actorOf, guarded } from "@/server/actions/guarded";
import type { AuditAction } from "@/server/audit/actions";
import { recordAudit } from "@/server/audit/record";
import type { CurrentAdmin } from "@/server/auth/current-admin";
import type { ConnectorResult } from "@/server/connectors/client";
import {
  deleteProductUser,
  grantSiteSlot,
  resetUserScreenLock,
  resetUserTwoFactor,
  setUserAudience,
  setUserRole,
  setUserStatus,
  startImpersonation,
} from "@/server/connectors/products-api";
import { getProduct, type ProductView } from "@/server/products/products.service";

type Target = { productKey: string; label: string };

type ProductAction<S extends z.ZodType<Target>> = {
  schema: S;
  permission: PlatformPermission;
  audit: AuditAction;
  target: (input: z.infer<S>) => { kind: string; id: string; label?: string };
  after?: (input: z.infer<S>) => Record<string, unknown>;
  call: (product: ProductView, admin: CurrentAdmin, input: z.infer<S>) => Promise<ConnectorResult<unknown>>;
  success: string;
  data?: (result: unknown) => Record<string, string>;
};

async function runProductAction<S extends z.ZodType<Target>>(spec: ProductAction<S>, formData: FormData): Promise<ActionState> {
  const parsed = spec.schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return invalid(parsed.error);
  const input = parsed.data;

  return guarded({ permission: spec.permission, product: input.productKey, stepUp: true }, async ({ admin, context }) => {
    const product = await getProduct(input.productKey);
    if (!product) return fail(customersCopy.notFound);
    if (!product.capabilities.includes("user-actions")) return fail(customersCopy.unsupported);

    const result = await spec.call(product, admin, input);
    await recordAudit({
      actor: actorOf(admin),
      action: spec.audit,
      product: product.key,
      target: spec.target(input),
      after: spec.after?.(input),
      outcome: result.ok ? "ok" : "failed",
      reason: result.ok ? undefined : result.message,
      context,
    });
    if (!result.ok) return fail(result.message);

    if (!spec.data) revalidatePath(routes.users, "layout");
    return ok(spec.success, spec.data?.(result.data));
  });
}

const userTarget = (input: { userId: string; label: string }) => ({ kind: "user", id: input.userId, label: input.label });

export async function resetTwoFactorAction(_state: ActionState, formData: FormData) {
  return runProductAction(
    {
      schema: userTargetSchema,
      permission: "users:suspend",
      audit: "customer.two_factor_reset",
      target: userTarget,
      call: (product, admin, input) => resetUserTwoFactor(product, admin, input.userId),
      success: customersCopy.twoFactorReset,
    },
    formData,
  );
}

export async function resetScreenLockAction(_state: ActionState, formData: FormData) {
  return runProductAction(
    {
      schema: userTargetSchema,
      permission: "users:suspend",
      audit: "customer.screen_lock_reset",
      target: userTarget,
      call: (product, admin, input) => resetUserScreenLock(product, admin, input.userId),
      success: customersCopy.screenLockReset,
    },
    formData,
  );
}

export async function impersonateUserAction(_state: ActionState, formData: FormData) {
  return runProductAction(
    {
      schema: userTargetSchema,
      permission: "users:impersonate",
      audit: "customer.impersonated",
      target: userTarget,
      call: (product, admin, input) => startImpersonation(product, admin, input.userId),
      success: customersCopy.impersonationReady,
      data: (result) => ({ url: (result as { url: string }).url }),
    },
    formData,
  );
}

export async function changeUserStatusAction(_state: ActionState, formData: FormData) {
  return runProductAction(
    {
      schema: userStatusSchema,
      permission: "users:suspend",
      audit: "customer.status_changed",
      target: userTarget,
      after: (input) => ({ status: input.status, reason: input.reason }),
      call: (product, admin, input) => setUserStatus(product, admin, input.userId, input.status, input.reason),
      success: customersCopy.statusChanged,
    },
    formData,
  );
}

export async function changeUserRoleAction(_state: ActionState, formData: FormData) {
  return runProductAction(
    {
      schema: userRoleSchema,
      permission: "users:roles",
      audit: "customer.role_changed",
      target: userTarget,
      after: (input) => ({ role: input.role }),
      call: (product, admin, input) => setUserRole(product, admin, input.userId, input.role),
      success: customersCopy.roleChanged,
    },
    formData,
  );
}

export async function changeUserAudienceAction(_state: ActionState, formData: FormData) {
  return runProductAction(
    {
      schema: userAudienceSchema,
      permission: "users:roles",
      audit: "customer.audience_changed",
      target: userTarget,
      after: (input) => ({ audience: input.audience }),
      call: (product, admin, input) => setUserAudience(product, admin, input.userId, input.audience),
      success: customersCopy.audienceChanged,
    },
    formData,
  );
}

export async function deleteUserAction(_state: ActionState, formData: FormData) {
  return runProductAction(
    {
      schema: userTargetSchema,
      permission: "users:delete",
      audit: "customer.deleted",
      target: userTarget,
      call: (product, admin, input) => deleteProductUser(product, admin, input.userId),
      success: customersCopy.deleted,
    },
    formData,
  );
}

export async function grantSiteSlotAction(_state: ActionState, formData: FormData) {
  return runProductAction(
    {
      schema: workspaceTargetSchema,
      permission: "subscriptions:extend",
      audit: "customer.site_slot_granted",
      target: (input) => ({ kind: "workspace", id: input.workspaceId, label: input.label }),
      call: (product, admin, input) => grantSiteSlot(product, admin, input.workspaceId),
      success: customersCopy.siteSlotGranted,
    },
    formData,
  );
}
