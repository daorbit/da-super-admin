import type { PlatformPermission } from "@da-orbit/platform-connector";

export type PermissionGroup =
  | "Overview"
  | "Products"
  | "Users"
  | "Plans"
  | "Subscriptions"
  | "Payments"
  | "Admins"
  | "Configuration"
  | "Audit";

type PermissionInfo = {
  label: string;
  group: PermissionGroup;
  scoped: boolean;
  sensitive?: boolean;
};

export const PERMISSION_INFO: Record<PlatformPermission, PermissionInfo> = {
  "overview:read": { label: "View the overview", group: "Overview", scoped: true },
  "products:read": { label: "View products", group: "Products", scoped: true },
  "products:configure": { label: "Change product settings", group: "Products", scoped: true },
  "products:toggle": { label: "Enable or disable products", group: "Products", scoped: true, sensitive: true },
  "users:read": { label: "View users", group: "Users", scoped: true },
  "users:suspend": { label: "Suspend and reactivate users", group: "Users", scoped: true, sensitive: true },
  "users:delete": { label: "Delete users", group: "Users", scoped: true, sensitive: true },
  "users:roles": { label: "Change user roles in products", group: "Users", scoped: true, sensitive: true },
  "users:impersonate": { label: "Sign in as a user", group: "Users", scoped: true, sensitive: true },
  "users:link": { label: "Link and unlink accounts", group: "Users", scoped: true },
  "users:email": { label: "Email users", group: "Users", scoped: true, sensitive: true },
  "reviews:moderate": { label: "Publish, hide and delete reviews", group: "Users", scoped: true },
  "plans:read": { label: "View plans and prices", group: "Plans", scoped: true },
  "plans:edit": { label: "Edit plan drafts", group: "Plans", scoped: true },
  "plans:publish": { label: "Publish plans and prices", group: "Plans", scoped: true, sensitive: true },
  "promotions:edit": { label: "Manage promotions", group: "Plans", scoped: true },
  "subscriptions:read": { label: "View subscriptions", group: "Subscriptions", scoped: true },
  "subscriptions:assign": { label: "Assign plans", group: "Subscriptions", scoped: true, sensitive: true },
  "subscriptions:extend": { label: "Extend periods and add credits", group: "Subscriptions", scoped: true },
  "subscriptions:cancel": { label: "Cancel renewals", group: "Subscriptions", scoped: true, sensitive: true },
  "payments:read": { label: "View payments and revenue", group: "Payments", scoped: true },
  "payments:refund": { label: "Refund payments", group: "Payments", scoped: true, sensitive: true },
  "payments:export": { label: "Export payments", group: "Payments", scoped: true, sensitive: true },
  "admins:read": { label: "View administrators", group: "Admins", scoped: false },
  "admins:manage": { label: "Invite and manage administrators", group: "Admins", scoped: false, sensitive: true },
  "config:read": { label: "View configuration", group: "Configuration", scoped: true },
  "config:edit": { label: "Change configuration", group: "Configuration", scoped: true, sensitive: true },
  "flags:edit": { label: "Change feature flags", group: "Configuration", scoped: true },
  "maintenance:toggle": { label: "Turn maintenance mode on or off", group: "Configuration", scoped: true, sensitive: true },
  "audit:read": { label: "View the audit log", group: "Audit", scoped: false },
  "audit:export": { label: "Export the audit log", group: "Audit", scoped: false, sensitive: true },
};

export const PERMISSION_GROUPS: PermissionGroup[] = [
  "Overview",
  "Products",
  "Users",
  "Plans",
  "Subscriptions",
  "Payments",
  "Admins",
  "Configuration",
  "Audit",
];

export function permissionsInGroup(group: PermissionGroup): PlatformPermission[] {
  return (Object.keys(PERMISSION_INFO) as PlatformPermission[]).filter((key) => PERMISSION_INFO[key].group === group);
}
