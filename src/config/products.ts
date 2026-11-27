import type { KnownProductKey } from "@da-orbit/platform-connector";
import type { MantineColor } from "@mantine/core";

export const PRODUCT_CAPABILITIES = ["users", "user-actions", "billing", "payments", "metrics", "config", "health"] as const;
export type ProductCapability = (typeof PRODUCT_CAPABILITIES)[number];

export const PRODUCT_STATUSES = ["active", "disabled", "maintenance"] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export const PRODUCT_KINDS = ["standalone", "hosted"] as const;
export type ProductKind = (typeof PRODUCT_KINDS)[number];

export type ProductSeed = {
  key: KnownProductKey;
  name: string;
  description: string;
  kind: ProductKind;
  hostProductKey?: KnownProductKey;
  baseUrl: string;
  plannedCapabilities: ProductCapability[];
  sortOrder: number;
};

export const PRODUCT_SEEDS: ProductSeed[] = [
  {
    key: "quantalog",
    name: "Quantalog",
    description: "Analytics, lead capture, scheduling, reports and the business apps workspace.",
    kind: "standalone",
    baseUrl: "https://quantalog-be.daorbit.in",
    plannedCapabilities: ["users", "user-actions", "billing", "payments", "metrics", "config", "health"],
    sortOrder: 0,
  },
  {
    key: "pexlora",
    name: "Pexlora",
    description: "Image processing and conversion tools with one-time Pro passes.",
    kind: "standalone",
    baseUrl: "",
    plannedCapabilities: ["users", "billing", "payments", "metrics", "config", "health"],
    sortOrder: 1,
  },
  {
    key: "da-forms",
    name: "DA Forms",
    description: "Forms and lead capture, hosted inside Quantalog workspaces.",
    kind: "hosted",
    hostProductKey: "quantalog",
    baseUrl: "https://forms.daorbit.in",
    plannedCapabilities: ["metrics", "health"],
    sortOrder: 2,
  },
  {
    key: "invoicing",
    name: "Invoicing",
    description: "Quotations and invoices, a Quantalog app.",
    kind: "hosted",
    hostProductKey: "quantalog",
    baseUrl: "https://invoicing.daorbit.in",
    plannedCapabilities: ["metrics", "health"],
    sortOrder: 3,
  },
];

export const CAPABILITY_LABELS: Record<ProductCapability, string> = {
  users: "Users",
  "user-actions": "User actions",
  billing: "Billing",
  payments: "Payments",
  metrics: "Metrics",
  config: "Configuration",
  health: "Health",
};

const PRODUCT_COLORS: Record<string, MantineColor> = {
  quantalog: "indigo",
  pexlora: "green",
  "da-forms": "orange",
  invoicing: "violet",
};

export function productColor(key: string): MantineColor {
  return PRODUCT_COLORS[key] ?? "gray";
}

const PRODUCT_LOGOS: Record<string, string> = {
  quantalog: "/products/quantalog.png",
  pexlora: "/products/pexlora.png",
  invoicing: "/products/invoicing.png",
};

export function productLogo(key: string): string | null {
  return PRODUCT_LOGOS[key] ?? null;
}

export const STATUS_LABELS: Record<ProductStatus, string> = {
  active: "Active",
  disabled: "Disabled",
  maintenance: "Maintenance",
};
