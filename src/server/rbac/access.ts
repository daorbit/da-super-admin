import type { PlatformPermission } from "@da-orbit/platform-connector";
import { PERMISSION_INFO } from "@/config/permissions";
import { SUPER_ADMIN_ROLE } from "@/config/system-roles";

export const ALL = "*";

export type ProductScope = typeof ALL | string[];

export type Grant = {
  roleKey: string;
  roleName: string;
  permissions: ReadonlySet<PlatformPermission>;
  products: ProductScope;
};

export type Access = { grants: Grant[] };

function scopeIncludes(scope: ProductScope, product: string) {
  return scope === ALL || scope.includes(product);
}

export function can(access: Access, permission: PlatformPermission, product?: string): boolean {
  const scoped = PERMISSION_INFO[permission].scoped;
  return access.grants.some((grant) => {
    if (!grant.permissions.has(permission)) return false;
    if (!scoped) return grant.products === ALL;
    return product ? scopeIncludes(grant.products, product) : true;
  });
}

export function productsFor(access: Access, permission: PlatformPermission): ProductScope {
  const products = new Set<string>();
  for (const grant of access.grants) {
    if (!grant.permissions.has(permission)) continue;
    if (grant.products === ALL) return ALL;
    grant.products.forEach((product) => products.add(product));
  }
  return [...products];
}

export function heldPermissions(access: Access): Set<PlatformPermission> {
  return new Set(access.grants.flatMap((grant) => [...grant.permissions]));
}

export function isSuperAdmin(access: Access): boolean {
  return access.grants.some((grant) => grant.roleKey === SUPER_ADMIN_ROLE);
}

export function coversGrant(access: Access, permissions: PlatformPermission[], products: ProductScope): boolean {
  return permissions.every((permission) => {
    const held = productsFor(access, permission);
    if (held === ALL) return true;
    if (products === ALL || !PERMISSION_INFO[permission].scoped) return false;
    return products.every((product) => held.includes(product));
  });
}

export function normaliseScope(products: string[] | null | undefined): ProductScope {
  if (!products?.length || products.includes(ALL)) return ALL;
  return [...new Set(products)].sort();
}
