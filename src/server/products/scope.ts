import "server-only";
import type { PlatformPermission } from "@da-orbit/platform-connector";
import type { ProductCapability } from "@/config/products";
import type { CurrentAdmin } from "@/server/auth/current-admin";
import { can } from "@/server/rbac/access";
import { listProducts, type ProductView } from "@/server/products/products.service";

export async function productsFor(admin: CurrentAdmin, capability: ProductCapability, permission: PlatformPermission): Promise<ProductView[]> {
  const products = await listProducts();
  return products.filter(
    (product) => product.plannedCapabilities.includes(capability) && product.status !== "disabled" && can(admin.access, permission, product.key),
  );
}

export function pickProduct(products: ProductView[], requested: string | undefined) {
  return products.find((product) => product.key === requested) ?? products[0] ?? null;
}
