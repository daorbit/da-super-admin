export const CATALOG_CURRENCIES = ["INR", "USD"] as const;
export type CatalogCurrency = (typeof CATALOG_CURRENCIES)[number];

export const FX_BASE: CatalogCurrency = "INR";

export const PRICE_CYCLES = ["once", "monthly", "yearly"] as const;
export type PriceCycle = (typeof PRICE_CYCLES)[number];

export const PLAN_LADDERS = ["pass"] as const;
export const PLAN_STATUSES = ["active", "retired"] as const;

export const PROMOTION_KINDS = ["percent"] as const;
export const PROMOTION_STATUSES = ["active", "paused"] as const;
export const PROMOTION_SOURCES = ["seasonal", "admin"] as const;

export const RELEASE_REASONS = ["import", "price_changed", "fx_synced", "promotion_saved"] as const;
export type ReleaseReason = (typeof RELEASE_REASONS)[number];

export const CATALOG_PRODUCTS = ["pexlora"] as const;
export type CatalogProduct = (typeof CATALOG_PRODUCTS)[number];

export const CATALOG_TOKEN_DAYS = 30;

export const CATALOG_CACHE_SECONDS = 60;

export const RELEASE_HISTORY_SHOWN = 10;

export const PRICE_MAX_MINOR = 10_000_000;

export const OFFER_UTC_OFFSET = "+05:30";

export const OFFER_UTC_OFFSET_MS = 5.5 * 60 * 60 * 1000;

export function isCatalogProduct(value: string): value is CatalogProduct {
  return (CATALOG_PRODUCTS as readonly string[]).includes(value);
}
