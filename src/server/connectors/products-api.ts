import "server-only";
import type {
  CapabilitiesResponse,
  HealthResponse,
  MetricsSummary,
  Page,
  PlatformPayment,
  PlatformSubscription,
  PlatformUser,
  PlatformUserDetail,
} from "@da-orbit/platform-connector";
import { callConnector } from "@/server/connectors/client";
import type { ProductView } from "@/server/products/products.service";

type Admin = { id: string; email: string };
type Target = Pick<ProductView, "key" | "baseUrl">;

export const USERS_PAGE = 20;
export const TABLE_PAGE = 25;

export function fetchCapabilities(product: Target, admin: Admin) {
  return callConnector<CapabilitiesResponse>({ product, admin, scope: "products:read", path: "/capabilities", timeoutMs: 5000 });
}

export function fetchHealth(product: Target, admin: Admin) {
  return callConnector<HealthResponse>({ product, admin, scope: "products:read", path: "/health", timeoutMs: 5000 });
}

export function fetchMetrics(product: Target, admin: Admin, range: { from: Date; to: Date }) {
  return callConnector<MetricsSummary>({
    product,
    admin,
    scope: "overview:read",
    path: "/metrics/summary",
    query: { from: range.from.toISOString(), to: range.to.toISOString() },
    timeoutMs: 10_000,
  });
}

export function fetchUsers(product: Target, admin: Admin, query: { q?: string; cursor?: string; limit?: number }) {
  return callConnector<Page<PlatformUser>>({ product, admin, scope: "users:read", path: "/users", query: { limit: USERS_PAGE, ...query } });
}

export function fetchUser(product: Target, admin: Admin, id: string) {
  return callConnector<PlatformUserDetail>({ product, admin, scope: "users:read", path: `/users/${encodeURIComponent(id)}`, timeoutMs: 10_000 });
}

export function fetchSubscriptions(product: Target, admin: Admin, query: { status?: string; cursor?: string }) {
  return callConnector<Page<PlatformSubscription>>({ product, admin, scope: "subscriptions:read", path: "/subscriptions", query: { limit: TABLE_PAGE, ...query } });
}

export function fetchPayments(product: Target, admin: Admin, query: { status?: string; cursor?: string }) {
  return callConnector<Page<PlatformPayment>>({ product, admin, scope: "payments:read", path: "/payments", query: { limit: TABLE_PAGE, ...query } });
}
