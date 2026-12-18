export type PxCounts = { files: number; ai: number };

export const PX_ROLES = ["user", "super_admin"] as const;
export type PxRole = (typeof PX_ROLES)[number];

export type PxUser = {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  role: PxRole;
  owner: boolean;
  hasGoogle: boolean;
  hasPassword: boolean;
  joined: string;
  usage: PxCounts;
  totals?: PxCounts;
  limits: PxCounts;
  custom: { files: number | null; ai: number | null };
  plan: { tier: string; id: string; expiresAt: string | null } | null;
  lapsedPlan: boolean;
  status: "active" | "suspended";
};

export type PxUsageHistory = { from: string | null; to: string; totals: PxCounts; days: (PxCounts & { day: string })[] };

type PxFileTotals = { runs: number; files: number; inputBytes: number; outputBytes: number };

type PxFormatChange = { from: string; to: string };

export type PxFileEvent = PxFormatChange & { id: string; tool: string; files: number; inputBytes: number; outputBytes: number; at: string };

export type PxFileActivity = {
  from: string | null;
  to: string;
  retentionDays: number;
  totals: PxFileTotals;
  tools: (PxFileTotals & { tool: string })[];
  conversions: (PxFileTotals & PxFormatChange)[];
  recent: PxFileEvent[];
};

export type PxUserPage ={ users: PxUser[]; total: number; page: number; pageCount: number };

export type PxPurchaseStatus = "created" | "paid" | "failed" | "refunded";

export type PxPurchase = {
  id: string;
  plan: string;
  amount: number;
  currency: string;
  status: PxPurchaseStatus;
  orderId: string;
  paymentId: string | null;
  createdAt: string;
  paidAt: string | null;
  refundedAt: string | null;
};

export const PX_FILE_KINDS = ["image", "vector", "pdf", "office", "sheet", "audio", "video"] as const;
export type PxFileKind = (typeof PX_FILE_KINDS)[number];

export type PxPerks = { pro: boolean; filesPerBatch: number; parallelJobs: number; localSizeLimitsMb: Record<PxFileKind, number> };

export type PxUserProfile = { user: PxUser; purchases: PxPurchase[]; perks: PxPerks; defaults: { free: PxCounts; pro: PxCounts } };

export const PX_PURCHASE_STATUS: Record<PxPurchaseStatus, { label: string; tone: "success" | "neutral" | "danger" | "warning" }> = {
  paid: { label: "Paid", tone: "success" },
  created: { label: "Started", tone: "neutral" },
  failed: { label: "Failed", tone: "danger" },
  refunded: { label: "Refunded", tone: "warning" },
};

export const PX_FILE_KIND_LABELS: Record<PxFileKind, string> = {
  image: "Images",
  vector: "Vectors",
  pdf: "PDFs",
  office: "Documents",
  sheet: "Sheets",
  audio: "Audio",
  video: "Video",
};

export const PX_REVIEW_FILTERS = ["all", "pending", "published", "hidden"] as const;
export type PxReviewFilter = (typeof PX_REVIEW_FILTERS)[number];

export const PX_REVIEW_INTENTS = ["publish", "hide", "delete"] as const;
export type PxReviewIntent = (typeof PX_REVIEW_INTENTS)[number];

export type PxReview = {
  id: string;
  tool: string;
  rating: number;
  comment: string;
  name: string;
  consent: boolean;
  status: "pending" | "published" | "hidden";
  createdAt: string;
};

export type PxReviewPage = { reviews: PxReview[]; total: number; page: number; pageCount: number; counts: Record<PxReviewFilter, number> };

export const PX_PLAN_LABELS: Record<string, string> = {
  "pro-7": "Pro, 7 days",
  "pro-30": "Pro, 30 days",
  "pro-365": "Pro, 1 year",
  "pro-lifetime": "Pro, lifetime",
};
