import type { CatalogCurrency, CatalogProduct } from "@/config/catalog";

export type SeedPlan = {
  key: string;
  name: string;
  accessDays: number | null;
  featured: boolean;
  sortOrder: number;
  prices: Record<CatalogCurrency, number>;
};

export type SeedPromotion = {
  key: string;
  name: string;
  percentOff: number;
  startsAt: string | null;
  endsAt: string;
};

export type CatalogSeed = { plans: SeedPlan[]; promotions: SeedPromotion[] };

export const CATALOG_SEEDS: Record<CatalogProduct, CatalogSeed> = {
  pexlora: {
    plans: [
      { key: "pro-7", name: "7-Day Pass", accessDays: 7, featured: false, sortOrder: 0, prices: { INR: 4_900, USD: 99 } },
      { key: "pro-30", name: "30-Day Pass", accessDays: 30, featured: false, sortOrder: 1, prices: { INR: 9_900, USD: 199 } },
      { key: "pro-365", name: "1-Year Pass", accessDays: 365, featured: true, sortOrder: 2, prices: { INR: 49_900, USD: 599 } },
      { key: "pro-lifetime", name: "Lifetime", accessDays: null, featured: false, sortOrder: 3, prices: { INR: 149_900, USD: 1_799 } },
    ],
    promotions: [
      { key: "christmas-2026", name: "Christmas Sale", percentOff: 30, startsAt: null, endsAt: "2027-01-01T00:00:00+05:30" },
    ],
  },
};
