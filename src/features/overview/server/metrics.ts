import "server-only";
import type { MetricsSummary } from "@da-orbit/platform-connector";
import { cache } from "react";
import type { CurrentAdmin } from "@/server/auth/current-admin";
import { fetchMetrics } from "@/server/connectors/products-api";
import type { ConnectorResult } from "@/server/connectors/client";
import type { ProductView } from "@/server/products/products.service";
import { can } from "@/server/rbac/access";

const DAY_MS = 86_400_000;
export const OVERVIEW_PERIODS = [7, 30, 90] as const;
export type OverviewDays = (typeof OVERVIEW_PERIODS)[number];
export const OVERVIEW_DAYS: OverviewDays = 30;

export function parseOverviewDays(value: string | undefined): OverviewDays {
  return OVERVIEW_PERIODS.find((days) => String(days) === value) ?? OVERVIEW_DAYS;
}

export function overviewRange(days: OverviewDays = OVERVIEW_DAYS, now = Date.now()) {
  const to = new Date(Math.floor(now / 60_000) * 60_000);
  return { from: new Date(to.getTime() - days * DAY_MS).toISOString(), to: to.toISOString() };
}

const loadMetrics = cache(
  (productKey: string, baseUrl: string, adminId: string, adminEmail: string, from: string, to: string): Promise<ConnectorResult<MetricsSummary>> =>
    fetchMetrics({ key: productKey, baseUrl }, { id: adminId, email: adminEmail }, { from: new Date(from), to: new Date(to) }),
);

export function metricsFor(product: ProductView, admin: CurrentAdmin, range: { from: string; to: string }) {
  return loadMetrics(product.key, product.baseUrl, admin.id, admin.email, range.from, range.to);
}

export function metricProducts(products: ProductView[], admin: CurrentAdmin) {
  return products.filter(
    (product) => product.plannedCapabilities.includes("metrics") && product.status !== "disabled" && can(admin.access, "overview:read", product.key),
  );
}

export type PlatformTotals = {
  users: number;
  newUsers: number;
  paying: number;
  active: number | null;
  revenue: { currency: string; amountMinor: number }[];
  reporting: number;
  expected: number;
};

export async function platformTotals(products: ProductView[], admin: CurrentAdmin, range: { from: string; to: string }): Promise<PlatformTotals> {
  const standalone = products.filter((product) => product.kind === "standalone");
  const results = await Promise.all(standalone.map((product) => metricsFor(product, admin, range)));
  const revenue = new Map<string, number>();
  const totals = { users: 0, newUsers: 0, paying: 0, reporting: 0 };
  let active: number | null = null;

  for (const result of results) {
    if (!result.ok) continue;
    totals.reporting += 1;
    totals.users += result.data.users?.total ?? 0;
    totals.newUsers += result.data.users?.new ?? 0;
    totals.paying += result.data.paying ?? 0;
    const productActive = result.data.users?.active;
    if (productActive !== null && productActive !== undefined) active = (active ?? 0) + productActive;
    for (const money of result.data.revenue) revenue.set(money.currency, (revenue.get(money.currency) ?? 0) + money.amountMinor);
  }

  return {
    ...totals,
    active,
    expected: standalone.length,
    revenue: [...revenue].map(([currency, amountMinor]) => ({ currency, amountMinor })),
  };
}
