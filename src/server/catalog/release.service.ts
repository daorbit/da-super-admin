import { createHash } from "node:crypto";
import type { ReleaseReason } from "@/config/catalog";
import { connectToDatabase } from "@/server/db/connect";
import { isDuplicateKeyError } from "@/server/db/define-model";
import { CatalogPlan } from "@/server/db/models/CatalogPlan";
import { CatalogRelease } from "@/server/db/models/CatalogRelease";
import { PlanVersion } from "@/server/db/models/PlanVersion";
import { Promotion } from "@/server/db/models/Promotion";
import type { CatalogContent, CatalogPayload, PriceMap, ReleaseSummary } from "@/server/catalog/catalog.types";

const MAX_RETRIES = 3;

export function priceMap(prices: { currency: string; amountMinor: number }[]): PriceMap {
  const map: PriceMap = { INR: 0, USD: 0 };
  for (const price of prices) map[price.currency as keyof PriceMap] = price.amountMinor;
  return map;
}

async function currentContent(productKey: string) {
  const plans = await CatalogPlan.find({ productKey, status: "active" }).sort({ sortOrder: 1 }).lean();
  const versions = plans.length ? await PlanVersion.find({ $or: plans.map((plan) => ({ planId: plan._id, version: plan.currentVersion })) }).lean() : [];
  const byPlan = new Map(versions.map((version) => [version.planId.toString(), version]));
  const promotions = await Promotion.find({ productKey, status: "active" }).sort({ endsAt: 1 }).lean();

  const content: CatalogContent = {
    plans: plans.flatMap((plan) => {
      const version = byPlan.get(plan._id.toString());
      if (!version) return [];
      return [
        {
          key: plan.key,
          name: version.name,
          version: version.version,
          accessDays: version.accessDays ?? null,
          featured: plan.featured,
          sortOrder: plan.sortOrder,
          prices: priceMap(version.prices),
        },
      ];
    }),
    promotions: promotions.map((promotion) => ({
      key: promotion.key,
      name: promotion.name,
      kind: "percent" as const,
      percentOff: promotion.value,
      planKeys: promotion.planKeys,
      startsAt: promotion.startsAt ? new Date(promotion.startsAt).toISOString() : null,
      endsAt: new Date(promotion.endsAt).toISOString(),
    })),
  };

  return {
    content,
    planVersionIds: versions.map((version) => version._id),
    promotionIds: promotions.map((promotion) => promotion._id),
  };
}

function checksumOf(content: CatalogContent) {
  return createHash("sha256").update(JSON.stringify(content)).digest("hex");
}

export async function latestRelease(productKey: string) {
  await connectToDatabase();
  return CatalogRelease.findOne({ productKey }).sort({ version: -1 }).lean();
}

export async function latestPayload(productKey: string): Promise<CatalogPayload | null> {
  const release = await latestRelease(productKey);
  return release ? (release.payload as CatalogPayload) : null;
}

export async function publishRelease(productKey: string, reason: ReleaseReason, publishedBy: string) {
  await connectToDatabase();
  const { content, planVersionIds, promotionIds } = await currentContent(productKey);
  const checksum = checksumOf(content);

  for (let attempt = 0; attempt < MAX_RETRIES; attempt += 1) {
    const latest = await latestRelease(productKey);
    if (latest?.checksum === checksum) return { published: false, version: latest.version };
    const version = (latest?.version ?? 0) + 1;
    const publishedAt = new Date();
    const payload: CatalogPayload = { productKey, version, checksum, publishedAt: publishedAt.toISOString(), ...content };
    try {
      await CatalogRelease.create({ productKey, version, reason, planVersionIds, promotionIds, payload, checksum, publishedBy, publishedAt });
      return { published: true, version };
    } catch (error) {
      if (!isDuplicateKeyError(error)) throw error;
    }
  }
  throw new Error("Couldn't publish the catalogue. Try again.");
}

export async function recentReleases(productKey: string, limit: number): Promise<ReleaseSummary[]> {
  await connectToDatabase();
  const releases = await CatalogRelease.find({ productKey }).sort({ version: -1 }).limit(limit).select("version reason publishedBy publishedAt checksum").lean();
  return releases.map((release) => ({
    version: release.version,
    reason: release.reason,
    publishedBy: release.publishedBy,
    publishedAt: new Date(release.publishedAt).toISOString(),
    checksum: release.checksum,
  }));
}
