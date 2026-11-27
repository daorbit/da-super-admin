import type { PlatformPermission } from "@da-orbit/platform-connector";
import { routes } from "@/config/site";

export type NavIcon = "overview" | "products" | "users" | "subscriptions" | "payments" | "admins" | "roles" | "audit" | "settings";

export type NavItem = {
  label: string;
  href: string;
  icon: NavIcon;
  permission?: PlatformPermission;
  description: string;
};

export type NavSection = {
  title: string;
  items: NavItem[];
};

export const NAV_SECTIONS: NavSection[] = [
  {
    title: "Platform",
    items: [
      { label: "Overview", href: routes.home, icon: "overview", description: "Health of the platform at a glance" },
      { label: "Products", href: routes.products, icon: "products", permission: "products:read", description: "Connected products and their status" },
    ],
  },
  {
    title: "Customers",
    items: [
      { label: "Users", href: routes.users, icon: "users", permission: "users:read", description: "Accounts across every product" },
      { label: "Subscriptions", href: routes.subscriptions, icon: "subscriptions", permission: "subscriptions:read", description: "Plans, passes and renewals" },
      { label: "Payments", href: routes.payments, icon: "payments", permission: "payments:read", description: "Orders, refunds and failures" },
    ],
  },
  {
    title: "Access",
    items: [
      { label: "Administrators", href: routes.admins, icon: "admins", permission: "admins:read", description: "People who can use this console" },
      { label: "Roles", href: routes.roles, icon: "roles", permission: "admins:read", description: "What each role is allowed to do" },
      { label: "Audit log", href: routes.audit, icon: "audit", permission: "audit:read", description: "Every action taken in this console" },
    ],
  },
  {
    title: "Account",
    items: [
      { label: "Security", href: routes.settings, icon: "settings", description: "Your password and signed-in devices" },
    ],
  },
];

export function findNavItem(pathname: string): NavItem | undefined {
  const items = NAV_SECTIONS.flatMap((section) => section.items);
  return (
    items.find((item) => item.href === pathname) ??
    items.filter((item) => item.href !== routes.home).find((item) => pathname.startsWith(`${item.href}/`))
  );
}
