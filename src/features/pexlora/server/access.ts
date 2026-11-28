import "server-only";
import type { PexloraExtrasAllowed } from "@/features/pexlora/components/PexloraRowExtras";
import type { CurrentAdmin } from "@/server/auth/current-admin";
import type { ProductView } from "@/server/products/products.service";
import { can } from "@/server/rbac/access";

export function pexloraExtrasAllowed(admin: CurrentAdmin, product: ProductView): PexloraExtrasAllowed {
  return { limits: can(admin.access, "subscriptions:extend", product.key), roles: can(admin.access, "users:roles", product.key) };
}
