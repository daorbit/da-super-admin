import type { Types } from "mongoose";
import { CATALOG_CURRENCIES, CATALOG_PRODUCTS, RELEASE_HISTORY_SHOWN } from "@/config/catalog";
import { CATALOG_SEEDS } from "@/config/catalog-seeds";
import { connectToDatabase } from "@/server/db/connect";
import { CatalogPlan, type CatalogPlanDocument } from "@/server/db/models/CatalogPlan";
import { PlanVersion, type PlanVersionDocument } from "@/server/db/models/PlanVersion";
import { Promotion } from "@/server/db/models/Promotion";
import type { CatalogOverview, FxSyncChange, PriceMap, PromotionView } from "@/server/catalog/catalog.types";
import { convertCharmPrice } from "@/server/catalog/fx-math";
import { fetchRates, fxConfigured, getCachedRates, type FxSnapshot } from "@/server/catalog/fx.service";
import { priceMap, publishRelease, recentReleases } from "@/server/catalog/release.service";

const HISTORY_PER_PLAN = 5;

type VersionSource = "import" | "admin" | "fx";

function toPrices(map: PriceMap) {
  return CATALOG_CURRENCIES.map((currency) => ({ currency, cycle: "once" as const, amountMinor: map[currency] }));
}

async function addVersion(
  plan: Pick<CatalogPlanDocument, "currentVersion"> & { _id: Types.ObjectId },
  details: { name: string; accessDays: number | null },
  prices: PriceMap,
  source: VersionSource,
  publishedBy: string,
  fxRate: number | null,
) {
  const version = plan.currentVersion + 1;
  await PlanVersion.create({ planId: plan._id, version, ...details, prices: toPrices(prices), source, publishedBy, fxRate });
  await CatalogPlan.updateOne({ _id: plan._id }, { $set: { currentVersion: version } });
  return version;
}

async function currentVersionOf(plan: { _id: Types.ObjectId; currentVersion: number }) {
  return PlanVersion.findOne({ planId: plan._id, version: plan.currentVersion }).lean();
}

export async function importCatalogSeed(productKey: (typeof CATALOG_PRODUCTS)[number], publishedBy: string) {
  await connectToDatabase();
  if (await CatalogPlan.exists({ productKey })) return { imported: false };

  const seed = CATALOG_SEEDS[productKey];
  for (const entry of seed.plans) {
    const plan = await CatalogPlan.create({ productKey, key: entry.key, featured: entry.featured, sortOrder: entry.sortOrder });
    await addVersion(plan, { name: entry.name, accessDays: entry.accessDays }, entry.prices, "import", publishedBy, null);
  }
  for (const promotion of seed.promotions) {
    await Promotion.updateOne(
      { productKey, key: promotion.key },
      {
        $setOnInsert: {
          name: promotion.name,
          value: promotion.percentOff,
          startsAt: promotion.startsAt ? new Date(promotion.startsAt) : null,
          endsAt: new Date(promotion.endsAt),
          source: "seasonal",
          updatedBy: publishedBy,
        },
      },
      { upsert: true },
    );
  }
  await publishRelease(productKey, "import", publishedBy);
  return { imported: true };
}

export async function findPlan(productKey: string, key: string) {
  await connectToDatabase();
  return CatalogPlan.findOne({ productKey, key }).lean();
}

export async function savePlanPrice(productKey: string, key: string, inrMinor: number, publishedBy: string) {
  const plan = await findPlan(productKey, key);
  if (!plan) return null;
  const [current, snapshot] = await Promise.all([currentVersionOf(plan), getCachedRates()]);
  if (!current) return null;

  const before = priceMap(current.prices);
  const after: PriceMap = { INR: inrMinor, USD: snapshot ? convertCharmPrice(inrMinor, snapshot.rates.USD) : before.USD };
  if (after.INR === before.INR && after.USD === before.USD) return { before, after, version: plan.currentVersion, release: null };

  const version = await addVersion(plan, { name: current.name, accessDays: current.accessDays ?? null }, after, "admin", publishedBy, snapshot?.rates.USD ?? null);
  const release = await publishRelease(productKey, "price_changed", publishedBy);
  return { before, after, version, release };
}

export type PromotionInput = { key: string; name: string; percentOff: number; startsAt: Date | null; endsAt: Date; active: boolean };

export async function savePromotion(productKey: string, input: PromotionInput, updatedBy: string) {
  await connectToDatabase();
  const before = await Promotion.findOne({ productKey, key: input.key }).lean();
  await Promotion.updateOne(
    { productKey, key: input.key },
    {
      $set: {
        name: input.name,
        value: input.percentOff,
        startsAt: input.startsAt,
        endsAt: input.endsAt,
        status: input.active ? "active" : "paused",
        updatedBy,
      },
      $setOnInsert: { source: "admin" },
    },
    { upsert: true },
  );
  const release = await publishRelease(productKey, "promotion_saved", updatedBy);
  return { before, release };
}

export async function syncCatalogFx(publishedBy: string): Promise<{ snapshot: FxSnapshot; changes: FxSyncChange[]; releases: Record<string, number | null> }> {
  const snapshot = await fetchRates();
  const changes: FxSyncChange[] = [];
  const releases: Record<string, number | null> = {};

  for (const productKey of CATALOG_PRODUCTS) {
    const plans = await CatalogPlan.find({ productKey, status: "active" }).lean();
    let changed = false;
    for (const plan of plans) {
      const current = await currentVersionOf(plan);
      if (!current) continue;
      const prices = priceMap(current.prices);
      const usd = convertCharmPrice(prices.INR, snapshot.rates.USD);
      if (usd === prices.USD) continue;
      await addVersion(plan, { name: current.name, accessDays: current.accessDays ?? null }, { ...prices, USD: usd }, "fx", publishedBy, snapshot.rates.USD);
      changes.push({ productKey, planKey: plan.key, from: prices.USD, to: usd });
      changed = true;
    }
    releases[productKey] = changed ? (await publishRelease(productKey, "fx_synced", publishedBy)).version : null;
  }

  return { snapshot, changes, releases };
}

export async function catalogOverview(productKey: string): Promise<CatalogOverview> {
  await connectToDatabase();
  const plans = await CatalogPlan.find({ productKey, status: "active" }).sort({ sortOrder: 1 }).lean();
  const [histories, promotions, releases, snapshot] = await Promise.all([
    Promise.all(plans.map((plan) => PlanVersion.find({ planId: plan._id }).sort({ version: -1 }).limit(HISTORY_PER_PLAN).lean<PlanVersionDocument[]>().exec())),
    Promotion.find({ productKey }).sort({ endsAt: -1 }).lean().exec(),
    recentReleases(productKey, RELEASE_HISTORY_SHOWN),
    getCachedRates(),
  ]);

  return {
    productKey,
    plans: plans.flatMap((plan, index) => {
      const [current, ...older] = histories[index] ?? [];
      if (!current) return [];
      return [
        {
          key: plan.key,
          name: current.name,
          version: current.version,
          accessDays: current.accessDays ?? null,
          featured: plan.featured,
          sortOrder: plan.sortOrder,
          prices: priceMap(current.prices),
          history: [current, ...older].map((entry) => ({
            version: entry.version,
            prices: priceMap(entry.prices),
            source: entry.source,
            publishedBy: entry.publishedBy,
            createdAt: new Date(entry.createdAt).toISOString(),
          })),
        },
      ];
    }),
    promotions: promotions.map(
      (promotion): PromotionView => ({
        key: promotion.key,
        name: promotion.name,
        kind: "percent",
        percentOff: promotion.value,
        planKeys: promotion.planKeys,
        startsAt: promotion.startsAt ? new Date(promotion.startsAt).toISOString() : null,
        endsAt: new Date(promotion.endsAt).toISOString(),
        status: promotion.status,
        updatedBy: promotion.updatedBy,
      }),
    ),
    releases,
    fx: {
      configured: fxConfigured(),
      base: snapshot?.base ?? "INR",
      usd: snapshot?.rates.USD ?? null,
      fetchedAt: snapshot?.fetchedAt ?? null,
      nextUpdateAt: snapshot?.nextUpdateAt ?? null,
    },
  };
}
