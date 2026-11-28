import "server-only";
import type { UserActionsAllowed } from "@/features/customers/components/UserActionDialogs";
import type { CurrentAdmin } from "@/server/auth/current-admin";
import { QUANTALOG_KEY } from "@/server/connectors/product-admin";
import type { ProductView } from "@/server/products/products.service";
import { can } from "@/server/rbac/access";

export function supportsActions(product: ProductView) {
  return product.capabilities.includes("user-actions");
}

export function userActionsAllowed(admin: CurrentAdmin, product: ProductView): UserActionsAllowed {
  const quantalog = product.key === QUANTALOG_KEY;
  const allowed = (permission: Parameters<typeof can>[1]) => can(admin.access, permission, product.key);
  return {
    live: supportsActions(product),
    suspend: allowed("users:suspend"),
    signInResets: quantalog && allowed("users:suspend"),
    roles: quantalog && allowed("users:roles"),
    remove: allowed("users:delete"),
    impersonate: quantalog && allowed("users:impersonate"),
  };
}

export function canEmailUsers(admin: CurrentAdmin, product: ProductView) {
  return product.key === QUANTALOG_KEY && can(admin.access, "users:email", product.key);
}

export function canGrantSiteSlots(admin: CurrentAdmin, product: ProductView) {
  return supportsActions(product) && can(admin.access, "subscriptions:extend", product.key);
}
