import "server-only";
import type { PlatformPermission } from "@da-orbit/platform-connector";
import { cache } from "react";
import type { ProductCapability } from "@/config/products";
import { ALL_PRODUCTS } from "@/config/scope";
import type { CurrentAdmin } from "@/server/auth/current-admin";
import { listProducts, type ProductView } from "@/server/products/products.service";
import { readScopeCookie } from "@/server/products/scope-cookie";
import { can } from "@/server/rbac/access";

const cachedProducts = cache(listProducts);

export async function productsFor(admin: CurrentAdmin, capability: ProductCapability, permission: PlatformPermission): Promise<ProductView[]> {
  const products = await cachedProducts();
  return products.filter(
    (product) => product.plannedCapabilities.includes(capability) && product.status !== "disabled" && can(admin.access, permission, product.key),
  );
}

export async function currentScope(admin: CurrentAdmin): Promise<ProductView | null> {
  const key = await readScopeCookie();
  if (key === ALL_PRODUCTS) return null;
  const products = await cachedProducts();
  return products.find((product) => product.key === key && can(admin.access, "products:read", product.key)) ?? null;
}

export function withinScope<T extends { key: string }>(products: T[], scope: { key: string } | null): T[] {
  return scope ? products.filter((product) => product.key === scope.key) : products;
}
