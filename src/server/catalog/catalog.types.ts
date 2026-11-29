import type { CatalogCurrency, ReleaseReason } from "@/config/catalog";

export type PriceMap = Record<CatalogCurrency, number>;

export type PublishedPlan = {
  key: string;
  name: string;
  version: number;
  accessDays: number | null;
  featured: boolean;
  sortOrder: number;
  prices: PriceMap;
};

export type PublishedPromotion = {
  key: string;
  name: string;
  kind: "percent";
  percentOff: number;
  planKeys: string[];
  startsAt: string | null;
  endsAt: string;
};

export type CatalogContent = { plans: PublishedPlan[]; promotions: PublishedPromotion[] };

export type CatalogPayload = CatalogContent & {
  productKey: string;
  version: number;
  checksum: string;
  publishedAt: string;
};

export type ReleaseSummary = {
  version: number;
  reason: ReleaseReason;
  publishedBy: string;
  publishedAt: string;
  checksum: string;
};

export type PlanHistoryEntry = {
  version: number;
  prices: PriceMap;
  source: "import" | "admin" | "fx";
  publishedBy: string;
  createdAt: string;
};

export type CatalogPlanView = PublishedPlan & { history: PlanHistoryEntry[] };

export type PromotionView = PublishedPromotion & { status: "active" | "paused"; updatedBy: string };

export type FxView = { configured: boolean; base: string; usd: number | null; fetchedAt: string | null; nextUpdateAt: string | null };

export type CatalogOverview = {
  productKey: string;
  plans: CatalogPlanView[];
  promotions: PromotionView[];
  releases: ReleaseSummary[];
  fx: FxView;
};

export type FxSyncChange = { productKey: string; planKey: string; from: number; to: number };
