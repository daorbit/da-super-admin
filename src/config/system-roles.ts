import { PLATFORM_PERMISSIONS, type PlatformPermission } from "@da-orbit/platform-connector";

export const SUPER_ADMIN_ROLE = "super_admin";

export type SystemRole = {
  key: string;
  name: string;
  description: string;
  permissions: PlatformPermission[];
};

export const SYSTEM_ROLES: SystemRole[] = [
  {
    key: SUPER_ADMIN_ROLE,
    name: "Super Admin",
    description: "Full access to every product and every setting.",
    permissions: [...PLATFORM_PERMISSIONS],
  },
  {
    key: "product_admin",
    name: "Product Admin",
    description: "Runs the products they are assigned to. Cannot delete users or move money.",
    permissions: [
      "overview:read",
      "products:read",
      "products:configure",
      "users:read",
      "users:suspend",
      "users:roles",
      "users:link",
      "plans:read",
      "subscriptions:read",
      "payments:read",
      "config:read",
      "flags:edit",
      "audit:read",
    ],
  },
  {
    key: "support_admin",
    name: "Support Admin",
    description: "Helps customers: views accounts, suspends abuse and extends periods.",
    permissions: [
      "overview:read",
      "products:read",
      "users:read",
      "users:suspend",
      "subscriptions:read",
      "subscriptions:extend",
      "payments:read",
    ],
  },
  {
    key: "finance_admin",
    name: "Finance Admin",
    description: "Payments, refunds and revenue across every product.",
    permissions: [
      "overview:read",
      "products:read",
      "plans:read",
      "subscriptions:read",
      "payments:read",
      "payments:refund",
      "payments:export",
      "audit:read",
    ],
  },
];
