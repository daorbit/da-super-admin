export const PLATFORM_PERMISSIONS = [
  "overview:read",
  "products:read",
  "products:configure",
  "products:toggle",
  "users:read",
  "users:suspend",
  "users:delete",
  "users:roles",
  "users:impersonate",
  "users:link",
  "users:email",
  "reviews:moderate",
  "plans:read",
  "plans:edit",
  "plans:publish",
  "promotions:edit",
  "subscriptions:read",
  "subscriptions:assign",
  "subscriptions:extend",
  "subscriptions:cancel",
  "payments:read",
  "payments:refund",
  "payments:export",
  "admins:read",
  "admins:manage",
  "config:read",
  "config:edit",
  "flags:edit",
  "maintenance:toggle",
  "audit:read",
  "audit:export",
] as const;

export type PlatformPermission = (typeof PLATFORM_PERMISSIONS)[number];

export function isPlatformPermission(value: unknown): value is PlatformPermission {
  return typeof value === "string" && (PLATFORM_PERMISSIONS as readonly string[]).includes(value);
}
