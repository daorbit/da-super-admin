export const CONNECTOR_CAPABILITIES = ["users", "billing", "payments", "metrics", "config", "health"] as const;
export type ConnectorCapability = (typeof CONNECTOR_CAPABILITIES)[number];

export const MAX_PAGE_SIZE = 50;

export type Page<T> = { items: T[]; nextCursor: string | null };

export type CapabilitiesResponse = {
  product: string;
  connectorVersion: string;
  capabilities: ConnectorCapability[];
};

export type HealthCheck = { name: string; ok: boolean; latencyMs?: number; detail?: string };

export type HealthResponse = { ok: boolean; product: string; time: string; checks: HealthCheck[] };

export type AccountStatus = "active" | "suspended" | "deactivated";

export const USER_AUDIENCES = ["internal", "external"] as const;
export type UserAudience = (typeof USER_AUDIENCES)[number];

export const PRODUCT_USER_ROLES = ["user", "admin"] as const;
export type ProductUserRole = (typeof PRODUCT_USER_ROLES)[number];

export type PlanSummary = {
  key: string;
  name: string;
  status: "active" | "expired" | "lifetime";
  expiresAt: string | null;
};

export type PlatformUser = {
  id: string;
  email: string;
  name: string;
  emailVerified: boolean;
  status: AccountStatus;
  role: string;
  createdAt: string;
  lastActiveAt: string | null;
  plan: PlanSummary | null;
  avatarUrl?: string | null;
  audience?: UserAudience;
};

export type PlatformWorkspace = {
  id: string;
  name: string;
  role: string;
  plan: PlanSummary | null;
  apps: string[];
  members: number;
  sites: number;
  createdAt: string;
};

export type SubscriptionStatus = "active" | "expired" | "trialing" | "cancelled" | "past_due";

export type PlatformSubscription = {
  id: string;
  subjectType: "workspace" | "user";
  subjectId: string;
  subjectLabel: string;
  ownerId: string;
  ownerEmail: string;
  planKey: string;
  planName: string;
  cycle: "monthly" | "yearly" | "once" | null;
  status: SubscriptionStatus;
  currentPeriodEnd: string | null;
  autoRenew: boolean;
  renewalStatus: string | null;
  createdAt: string;
};

export type PaymentKind = "plan" | "addon" | "app" | "pass";
export type PaymentStatus = "created" | "paid" | "failed" | "refunded";

export type PlatformPayment = {
  id: string;
  kind: PaymentKind;
  description: string;
  gateway: string;
  orderId: string | null;
  gatewayPaymentId: string | null;
  status: PaymentStatus;
  amountMinor: number;
  currency: string;
  userId: string;
  userEmail: string;
  subjectId: string | null;
  invoiceNumber: string | null;
  paidAt: string | null;
  createdAt: string;
};

export type UserSecurity = { totpEnabled: boolean; screenLockEnabled: boolean };

export type PlatformUserDetail = {
  user: PlatformUser;
  workspaces: PlatformWorkspace[];
  subscriptions: PlatformSubscription[];
  payments: PlatformPayment[];
  security?: UserSecurity;
  facts: { label: string; value: string }[];
};

export type MoneyTotal = { currency: string; amountMinor: number };

export type MetricsSummary = {
  from: string;
  to: string;
  users: { total: number; new: number; active: number | null } | null;
  paying: number | null;
  revenue: MoneyTotal[];
  extra: { key: string; label: string; value: number }[];
};

export type UsersQuery = { q?: string; cursor?: string; limit?: number };
export type SubscriptionsQuery = { status?: SubscriptionStatus; plan?: string; cursor?: string; limit?: number };
export type PaymentsQuery = { status?: PaymentStatus; cursor?: string; limit?: number };
