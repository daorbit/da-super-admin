import "server-only";
import type {
  AccountStatus,
  CapabilitiesResponse,
  HealthResponse,
  MetricsSummary,
  Page,
  PlatformPayment,
  PlatformSubscription,
  PlatformUser,
  PlatformUserDetail,
  ProductUserRole,
  UserAudience,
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

const userPath = (id: string) => `/users/${encodeURIComponent(id)}`;

export function resetUserTwoFactor(product: Target, admin: Admin, id: string) {
  return callConnector<{ id: string }>({ product, admin, scope: "users:suspend", method: "POST", path: `${userPath(id)}/two-factor/reset` });
}

export function resetUserScreenLock(product: Target, admin: Admin, id: string) {
  return callConnector<{ id: string }>({ product, admin, scope: "users:suspend", method: "POST", path: `${userPath(id)}/screen-lock/reset` });
}

export function setUserAudience(product: Target, admin: Admin, id: string, audience: UserAudience) {
  return callConnector<{ id: string; audience: UserAudience }>({ product, admin, scope: "users:roles", method: "PUT", path: `${userPath(id)}/audience`, body: { audience } });
}

export function startImpersonation(product: Target, admin: Admin, id: string) {
  return callConnector<{ url: string; expiresInSeconds: number }>({ product, admin, scope: "users:impersonate", method: "POST", path: `${userPath(id)}/impersonation` });
}

export function setUserStatus(product: Target, admin: Admin, id: string, status: AccountStatus, reason: string) {
  return callConnector<{ id: string; status: AccountStatus }>({ product, admin, scope: "users:suspend", method: "PUT", path: `${userPath(id)}/status`, body: { status, reason } });
}

export function setUserRole(product: Target, admin: Admin, id: string, role: ProductUserRole) {
  return callConnector<{ id: string; role: string; previousRole: string }>({ product, admin, scope: "users:roles", method: "PUT", path: `${userPath(id)}/role`, body: { role } });
}

export function deleteProductUser(product: Target, admin: Admin, id: string) {
  return callConnector<{ id: string; email: string }>({ product, admin, scope: "users:delete", method: "DELETE", path: userPath(id), timeoutMs: 30_000 });
}

export function grantSiteSlot(product: Target, admin: Admin, workspaceId: string) {
  return callConnector<{ workspaceId: string; addonSiteSlots: number }>({
    product,
    admin,
    scope: "subscriptions:extend",
    method: "POST",
    path: `/workspaces/${encodeURIComponent(workspaceId)}/site-slots`,
  });
}

export function fetchSubscriptions(product: Target, admin: Admin, query: { status?: string; cursor?: string; limit?: number }) {
  return callConnector<Page<PlatformSubscription>>({ product, admin, scope: "subscriptions:read", path: "/subscriptions", query: { limit: TABLE_PAGE, ...query } });
}

export function fetchPayments(product: Target, admin: Admin, query: { status?: string; cursor?: string; limit?: number }) {
  return callConnector<Page<PlatformPayment>>({ product, admin, scope: "payments:read", path: "/payments", query: { limit: TABLE_PAGE, ...query } });
}
