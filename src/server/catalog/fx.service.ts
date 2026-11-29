import { FX_BASE } from "@/config/catalog";
import { connectToDatabase } from "@/server/db/connect";
import { FxRate } from "@/server/db/models/FxRate";
import { env } from "@/server/env";

const API_BASE = "https://v6.exchangerate-api.com/v6";
const TIMEOUT_MS = 15_000;

export type FxSnapshot = { base: string; rates: { USD: number }; fetchedAt: string; nextUpdateAt: string | null };

type ProviderAnswer = {
  result?: string;
  "error-type"?: string;
  conversion_rates?: Record<string, number>;
  time_next_update_unix?: number;
};

export function fxConfigured() {
  return Boolean(env.exchangeRateApiKey);
}

export async function fetchRates(): Promise<FxSnapshot> {
  const key = env.exchangeRateApiKey;
  if (!key) throw new Error("EXCHANGERATE_API_KEY is not set");

  const response = await fetch(`${API_BASE}/${key}/latest/${FX_BASE}`, { signal: AbortSignal.timeout(TIMEOUT_MS), cache: "no-store" });
  const data = (await response.json().catch(() => null)) as ProviderAnswer | null;
  if (data?.result !== "success") throw new Error(`exchangerate-api: ${data?.["error-type"] ?? `status ${response.status}`}`);

  const usd = Number(data.conversion_rates?.USD);
  if (!Number.isFinite(usd) || usd <= 0) throw new Error("exchangerate-api: no usable USD rate");

  const snapshot: FxSnapshot = {
    base: FX_BASE,
    rates: { USD: usd },
    fetchedAt: new Date().toISOString(),
    nextUpdateAt: data.time_next_update_unix ? new Date(data.time_next_update_unix * 1000).toISOString() : null,
  };

  await connectToDatabase();
  await FxRate.updateOne({ base: FX_BASE }, { $set: snapshot }, { upsert: true });
  return snapshot;
}

export async function getCachedRates(): Promise<FxSnapshot | null> {
  await connectToDatabase();
  const row = await FxRate.findOne({ base: FX_BASE }).lean();
  const usd = row?.rates?.USD;
  if (!row || typeof usd !== "number" || !Number.isFinite(usd)) return null;
  return {
    base: row.base,
    rates: { USD: usd },
    fetchedAt: new Date(row.fetchedAt).toISOString(),
    nextUpdateAt: row.nextUpdateAt ? new Date(row.nextUpdateAt).toISOString() : null,
  };
}
