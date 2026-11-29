import type { PlatformPermission } from "@da-orbit/platform-connector";
import { routes } from "@/config/site";

export type NavIcon =
  | "overview"
  | "products"
  | "users"
  | "subscriptions"
  | "payments"
  | "admins"
  | "roles"
  | "audit"
  | "security"
  | "email"
  | "plans"
  | "addons"
  | "coupons"
  | "referrals"
  | "reviews"
  | "demo"
  | "database"
  | "alerts"
  | "status"
  | "productSettings";

export type NavItem = {
  label: string;
  icon: NavIcon;
  href?: string;
  permission?: PlatformPermission;
};

export type NavSection = {
  title: string;
  scoped: boolean;
  items: NavItem[];
};

export type LinkedNavItem = NavItem & { href: string };

const ACCESS_SECTIONS: NavSection[] = [
  {
    title: "Access",
    scoped: false,
    items: [
      { label: "Administrators", href: routes.admins, icon: "admins", permission: "admins:read" },
      { label: "Roles", href: routes.roles, icon: "roles", permission: "admins:read" },
      { label: "Audit log", href: routes.audit, icon: "audit", permission: "audit:read" },
    ],
  },
  {
    title: "Account",
    scoped: false,
    items: [{ label: "Security", href: routes.settings, icon: "security" }],
  },
];

const PLATFORM_SECTIONS: NavSection[] = [
  {
    title: "Platform",
    scoped: true,
    items: [
      { label: "Overview", href: routes.home, icon: "overview" },
      { label: "Products", href: routes.products, icon: "products", permission: "products:read" },
    ],
  },
  {
    title: "Customers",
    scoped: true,
    items: [
      { label: "Users", href: routes.users, icon: "users", permission: "users:read" },
      { label: "Subscriptions", href: routes.subscriptions, icon: "subscriptions", permission: "subscriptions:read" },
      { label: "Payments", href: routes.payments, icon: "payments", permission: "payments:read" },
    ],
  },
];

function overviewSection(): NavSection {
  return { title: "Product", scoped: true, items: [{ label: "Overview", href: routes.home, icon: "overview" }] };
}

function settingsItem(key: string): NavItem {
  return { label: "Settings", href: routes.product(key), icon: "productSettings", permission: "products:read" };
}

const PRODUCT_SECTIONS: Record<string, (key: string) => NavSection[]> = {
  quantalog: (key) => [
    overviewSection(),
    {
      title: "People",
      scoped: true,
      items: [
        { label: "Users", href: routes.users, icon: "users", permission: "users:read" },
        { label: "Email", href: routes.quantalog.email, icon: "email", permission: "users:read" },
      ],
    },
    {
      title: "Revenue",
      scoped: true,
      items: [
        { label: "Subscriptions", href: routes.subscriptions, icon: "subscriptions", permission: "subscriptions:read" },
        { label: "Payments", href: routes.payments, icon: "payments", permission: "payments:read" },
        { label: "Plans", href: routes.quantalog.plans, icon: "plans", permission: "plans:read" },
        { label: "Add-on packs", href: routes.quantalog.addons, icon: "addons", permission: "plans:read" },
        { label: "Coupons", href: routes.quantalog.coupons, icon: "coupons", permission: "plans:read" },
        { label: "Referrals", href: routes.quantalog.referrals, icon: "referrals", permission: "plans:read" },
      ],
    },
    {
      title: "System",
      scoped: true,
      items: [
        settingsItem(key),
        { label: "Demo", href: routes.quantalog.demo, icon: "demo", permission: "config:read" },
        { label: "Database", href: routes.quantalog.database, icon: "database", permission: "config:read" },
        { label: "System alerts", href: routes.quantalog.alerts, icon: "alerts", permission: "config:read" },
        { label: "Status page", href: routes.quantalog.status, icon: "status", permission: "config:read" },
      ],
    },
  ],
  pexlora: (key) => [
    overviewSection(),
    {
      title: "People",
      scoped: true,
      items: [
        { label: "Users", href: routes.users, icon: "users", permission: "users:read" },
        { label: "Reviews", href: routes.pexlora.reviews, icon: "reviews", permission: "users:read" },
      ],
    },
    {
      title: "Revenue",
      scoped: true,
      items: [
        { label: "Pro passes", href: routes.subscriptions, icon: "subscriptions", permission: "subscriptions:read" },
        { label: "Payments", href: routes.payments, icon: "payments", permission: "payments:read" },
        { label: "Plans and offers", href: routes.pexlora.plans, icon: "plans", permission: "plans:read" },
      ],
    },
    { title: "System", scoped: true, items: [settingsItem(key)] },
  ],
};

function hostedSections(key: string): NavSection[] {
  return [overviewSection(), { title: "System", scoped: true, items: [settingsItem(key)] }];
}

export function navFor(scopeKey: string | null): NavSection[] {
  if (!scopeKey) return [...PLATFORM_SECTIONS, ...ACCESS_SECTIONS];
  const build = PRODUCT_SECTIONS[scopeKey] ?? hostedSections;
  return [...build(scopeKey), ...ACCESS_SECTIONS];
}

export function isLinked(item: NavItem): item is LinkedNavItem {
  return Boolean(item.href);
}

export type NavLocation = { section: NavSection; item: LinkedNavItem };

export function findNavLocation(pathname: string, sections: NavSection[]): NavLocation | undefined {
  const entries = sections.flatMap((section) => section.items.filter(isLinked).map((item) => ({ section, item })));
  return (
    entries.find((entry) => entry.item.href === pathname) ??
    entries.filter((entry) => entry.item.href !== routes.home).find((entry) => pathname.startsWith(`${entry.item.href}/`))
  );
}
