import type { KnownProductKey } from "@da-orbit/platform-connector";

export const PRODUCT_CAPABILITIES = ["users", "billing", "payments", "metrics", "config", "health"] as const;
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
    plannedCapabilities: ["users", "billing", "payments", "metrics", "config", "health"],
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
  billing: "Billing",
  payments: "Payments",
  metrics: "Metrics",
  config: "Configuration",
  health: "Health",
};

export const STATUS_LABELS: Record<ProductStatus, string> = {
  active: "Active",
  disabled: "Disabled",
  maintenance: "Maintenance",
};
