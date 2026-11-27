import "server-only";
import type {
  QlAddon,
  QlCoupon,
  QlDbConnection,
  QlDbStats,
  QlDemoUsage,
  QlEmailStatus,
  QlEmailTemplate,
  QlFx,
  QlOpsAlerts,
  QlPlan,
  QlReferralOverview,
  QlReferralPage,
  QlReferralSettings,
  QlSegment,
  QlStatusOverview,
  QlTopReferrer,
  QlUserPage,
} from "@/features/quantalog/types";
import type { CurrentAdmin } from "@/server/auth/current-admin";
import { quantalogAdmin } from "@/server/connectors/quantalog-admin";

export const loadQlUsers = (admin: CurrentAdmin, query: { q?: string; audience?: string; role?: string; page?: number }) =>
  quantalogAdmin<QlUserPage>(admin, { scope: "users:read", path: "/users", query, timeoutMs: 20_000 });

export const loadPlans = (admin: CurrentAdmin) => quantalogAdmin<QlPlan[]>(admin, { scope: "plans:read", path: "/billing/plans" });
export const loadFx = (admin: CurrentAdmin) => quantalogAdmin<QlFx>(admin, { scope: "plans:read", path: "/billing/fx" });
export const loadAddons = (admin: CurrentAdmin) => quantalogAdmin<QlAddon[]>(admin, { scope: "plans:read", path: "/billing/addons" });
export const loadCoupons = (admin: CurrentAdmin) => quantalogAdmin<QlCoupon[]>(admin, { scope: "plans:read", path: "/billing/coupons" });

export const loadReferralSettings = (admin: CurrentAdmin) => quantalogAdmin<QlReferralSettings>(admin, { scope: "plans:read", path: "/referrals/settings" });
export const loadReferralOverview = (admin: CurrentAdmin) => quantalogAdmin<QlReferralOverview>(admin, { scope: "plans:read", path: "/referrals/overview" });
export const loadTopReferrers = (admin: CurrentAdmin) => quantalogAdmin<{ referrers: QlTopReferrer[] }>(admin, { scope: "plans:read", path: "/referrals/top" });
export const loadReferrals = (admin: CurrentAdmin, query: { q?: string; status?: string; page?: number }) =>
  quantalogAdmin<QlReferralPage>(admin, { scope: "plans:read", path: "/referrals", query });

export const loadDemo = (admin: CurrentAdmin) => quantalogAdmin<QlDemoUsage>(admin, { scope: "config:read", path: "/demo/usage" });
export const loadOpsAlerts = (admin: CurrentAdmin) => quantalogAdmin<QlOpsAlerts>(admin, { scope: "config:read", path: "/ops-alerts" });

export const loadDbStats = (admin: CurrentAdmin) => quantalogAdmin<QlDbStats>(admin, { scope: "config:read", path: "/db/stats", timeoutMs: 25_000 });
export const loadDbConnections = (admin: CurrentAdmin) => quantalogAdmin<QlDbConnection[]>(admin, { scope: "config:read", path: "/db/connections" });

export const loadEmailStatus = (admin: CurrentAdmin) => quantalogAdmin<QlEmailStatus>(admin, { scope: "users:read", path: "/email/status" });
export const loadEmailTemplates = (admin: CurrentAdmin) => quantalogAdmin<{ templates: QlEmailTemplate[] }>(admin, { scope: "users:read", path: "/email/templates" });
export const loadSegments = (admin: CurrentAdmin) => quantalogAdmin<{ segments: QlSegment[] }>(admin, { scope: "users:read", path: "/email/segments", timeoutMs: 25_000 });

export const loadStatusOverview = (admin: CurrentAdmin) => quantalogAdmin<QlStatusOverview>(admin, { scope: "config:read", path: "/status" });
