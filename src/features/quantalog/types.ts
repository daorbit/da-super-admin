export type QlAdminUser = {
  id: string;
  email: string;
  name: string;
  role: string;
  audience: "internal" | "external";
  status?: "active" | "suspended";
  avatarUrl: string;
  createdAt: string;
  totpEnabled: boolean;
  screenLockEnabled: boolean;
  workspaceCount: number;
  siteCount: number;
  eventCount: number;
  lastEventAt: string | null;
  plan: { slug: string; name: string; expired: boolean } | null;
};
export type QlUserPage = { users: QlAdminUser[]; total: number; page: number; pages: number };
export const QL_USER_AUDIENCES = ["internal", "external"] as const;
export const QL_USER_ROLES = ["user", "admin"] as const;

export const QL_CURRENCIES = ["INR", "USD"] as const;
export type QlCurrency = (typeof QL_CURRENCIES)[number];
export type PriceMap = Record<QlCurrency, number>;

export type QlPlan = { slug: string; name: string; description: string; sortOrder: number; priceMonthly: PriceMap; priceYearly: PriceMap };

export type QlFx = { configured: boolean; base: string; snapshot: { rates?: Record<string, number>; fetchedAt?: string } | null };

export const ADDON_TYPES = ["audit", "crawl", "orbit", "post-slots", "form-submissions", "media-slots"] as const;
export type QlAddon = { _id: string; name: string; slug: string; type: (typeof ADDON_TYPES)[number]; quantity: number; price: PriceMap; active: boolean; sortOrder: number };

export type QlCoupon = { _id: string; code: string; percentOff: number; active: boolean; expiresAt: string | null; uses?: number; createdAt?: string };

export type QlReferralSettings = { enabled: boolean; qualifyOn: "signup" | "first_payment"; rewardPercentOff: number; rewardValidDays: number; maxRewardsPerUser: number };
export type QlReferralOverview = {
  total: number;
  pending: number;
  rewarded: number;
  rejected: number;
  revoked: number;
  flagged: number;
  couponsRedeemed: number;
  couponsReady: number;
  codes: number;
};
export type QlPerson = { id: string; email: string; name: string } | null;
export const REFERRAL_STATUSES = ["pending", "rewarded", "rejected", "revoked"] as const;
export type QlReferralStatus = (typeof REFERRAL_STATUSES)[number];
export type QlReferral = {
  id: string;
  code: string;
  status: QlReferralStatus;
  flagged: boolean;
  createdAt: string;
  rewardedAt: string | null;
  referrer: QlPerson;
  referee: QlPerson;
  coupon: { code: string } | null;
};
export type QlReferralPage = { referrals: QlReferral[]; total: number; page: number; pages: number };
export type QlTopReferrer = { user: QlPerson; total: number; rewarded: number; code: { code: string; active: boolean } | null };

export type QlDemoUsage = { limit: number; today: number; activeIps: number; blocked: number; since: string };

export type QlOpsAlerts = { enabled: boolean; chatId: string; botTokenMask: string | null; usesPlatformBot: boolean; envConfigured: boolean };

export type QlCollectionStat = { name: string; count: number; dataSize: number; storageSize: number; indexSize: number };
export type QlDbStorage = {
  name: string;
  collections: number;
  objects: number;
  dataSize: number;
  storageSize: number;
  indexSize: number;
  used: number;
  limit: number;
  collectionStats: QlCollectionStat[];
};
export type QlCloudinary = { plan: string; storageUsed: number; storageLimit: number | null; bandwidthUsed: number; bandwidthLimit: number | null; resources: number } | null;
export type QlWorkersAiModel = { modelId: string; requests: number; failed: number; neurons: number; avgLatencyMs: number };
export type QlWorkersAi = { label: string; neuronsToday: number; dailyLimit: number; unavailable?: string; models: QlWorkersAiModel[] };
export type QlDbStats = QlDbStorage & { cloudinary: QlCloudinary; workersAi: QlWorkersAi[] };
export type QlDbConnection = { id: string; label: string; host: string; dbName: string; limit: number; createdAt: string };

export type QlEmailStatus = { configured: boolean; from: string };
export type QlEmailTemplate = { id: string; label: string; hint: string; segment: string; layout: string; subject: string; body: string };
export type QlSegment = { id: string; label: string; description: string; count: number };
export type QlSendResult = { sent: number; failed: number; notified: number };

export const INCIDENT_IMPACTS = ["minor", "major", "maintenance"] as const;
export const INCIDENT_STATUSES = ["investigating", "identified", "monitoring", "resolved", "scheduled", "in_progress", "completed"] as const;
export type QlIncidentStatus = (typeof INCIDENT_STATUSES)[number];
export type QlIncident = {
  id: string;
  title: string;
  impact: (typeof INCIDENT_IMPACTS)[number];
  components: string[];
  status: QlIncidentStatus;
  statusLabel: string;
  startedAt: string;
  resolvedAt: string | null;
  updates: { id: string; status: string; statusLabel: string; body: string; at: string }[];
};
export type QlComponent = { id: string; name: string; state: string; latencyMs: number | null; message: string; lastCheckedAt: string | null };
export type QlStatusOverview = {
  components: QlComponent[];
  open: QlIncident[];
  closed: QlIncident[];
  subscribers: { confirmed: number; pending: number };
  pendingEmails: number;
};
