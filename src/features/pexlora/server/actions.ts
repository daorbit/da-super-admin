"use server";

import { routes } from "@/config/site";
import { pxLimitsSchema, pxModerationSchema, pxRoleSchema, pxUserSchema } from "@/features/pexlora/schemas";
import type { ActionState } from "@/lib/action-state";
import { parseForm, runProductMutation, type ProductMutation } from "@/server/actions/product-mutation";
import { PEXLORA_KEY } from "@/server/connectors/product-admin";

function mutate(spec: Omit<ProductMutation, "productKey">) {
  return runProductMutation({ ...spec, productKey: PEXLORA_KEY });
}

const userPath = (id: string) => `/users/${encodeURIComponent(id)}`;

export async function changePxRoleAction(_state: ActionState, formData: FormData) {
  const input = parseForm(pxRoleSchema, formData);
  if (!input.ok) return input.state;
  return mutate({
    permission: "users:roles",
    audit: "pexlora.role_changed",
    target: { kind: "user", id: input.data.userId, label: input.data.label },
    after: { role: input.data.role },
    method: "PUT",
    path: `${userPath(input.data.userId)}/role`,
    body: { role: input.data.role },
    page: routes.users,
    success: input.data.role === "super_admin" ? "They're now a Pexlora super admin." : "They're now a regular user.",
  });
}

export async function setPxLimitsAction(_state: ActionState, formData: FormData) {
  const input = parseForm(pxLimitsSchema, formData);
  if (!input.ok) return input.state;
  const { files, ai } = input.data;
  return mutate({
    permission: "subscriptions:extend",
    audit: "pexlora.limits_changed",
    target: { kind: "user", id: input.data.userId, label: input.data.label },
    after: { files: files || "default", ai: ai || "default" },
    method: "PUT",
    path: `${userPath(input.data.userId)}/limits`,
    body: { files, ai },
    page: routes.users,
    success: "Daily limits saved.",
  });
}

export async function resetPxUsageAction(_state: ActionState, formData: FormData) {
  const input = parseForm(pxUserSchema, formData);
  if (!input.ok) return input.state;
  return mutate({
    permission: "subscriptions:extend",
    audit: "pexlora.usage_reset",
    target: { kind: "user", id: input.data.userId, label: input.data.label },
    method: "POST",
    path: `${userPath(input.data.userId)}/usage/reset`,
    page: routes.users,
    success: "Today's usage reset to zero.",
  });
}

export async function moderateReviewsAction(_state: ActionState, formData: FormData) {
  const input = parseForm(pxModerationSchema, formData, ["ids"]);
  if (!input.ok) return input.state;
  const { ids, intent } = input.data;
  const verb = { publish: "Published", hide: "Hid", delete: "Deleted" }[intent];
  return mutate({
    permission: "reviews:moderate",
    audit: "pexlora.reviews_moderated",
    target: { kind: "reviews", id: ids.join(","), label: `${ids.length} review${ids.length === 1 ? "" : "s"}` },
    after: { intent, count: ids.length },
    method: "POST",
    path: "/reviews/moderate",
    body: { ids, intent },
    page: routes.pexlora.reviews,
    success: (data) => {
      const changed = (data as { changed?: number }).changed ?? 0;
      return `${verb} ${changed} review${changed === 1 ? "" : "s"}.`;
    },
  });
}
