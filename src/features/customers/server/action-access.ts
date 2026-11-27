import "server-only";
import type { UserActionsAllowed } from "@/features/customers/components/UserActionDialogs";
import type { CurrentAdmin } from "@/server/auth/current-admin";
import { QUANTALOG_KEY } from "@/server/connectors/quantalog-admin";
import type { ProductView } from "@/server/products/products.service";
import { can } from "@/server/rbac/access";

function supportsActions(product: ProductView) {
  return product.capabilities.includes("user-actions");
}

export function userActionsAllowed(admin: CurrentAdmin, product: ProductView): UserActionsAllowed {
  return {
    live: supportsActions(product),
    security: can(admin.access, "users:suspend", product.key),
    roles: can(admin.access, "users:roles", product.key),
    remove: can(admin.access, "users:delete", product.key),
    impersonate: can(admin.access, "users:impersonate", product.key),
  };
}

export function canEmailUsers(admin: CurrentAdmin, product: ProductView) {
  return product.key === QUANTALOG_KEY && can(admin.access, "users:email", product.key);
}

export function canGrantSiteSlots(admin: CurrentAdmin, product: ProductView) {
  return supportsActions(product) && can(admin.access, "subscriptions:extend", product.key);
}
