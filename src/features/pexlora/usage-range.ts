const DAY_MS = 86_400_000;

export const PX_USAGE_PARAM = "usage";

export const PX_USAGE_RANGES = { "7d": 7, "30d": 30, "90d": 90 } as const;
export type PxUsageRange = keyof typeof PX_USAGE_RANGES;

export const PX_USAGE_RANGE_LABELS: Record<PxUsageRange, string> = { "7d": "7 days", "30d": "30 days", "90d": "90 days" };

export function pickUsageRange(value: string | undefined): PxUsageRange | undefined {
  return value && value in PX_USAGE_RANGES ? (value as PxUsageRange) : undefined;
}

export function usageFrom(range: PxUsageRange | undefined) {
  if (!range) return undefined;
  return new Date(Date.now() - (PX_USAGE_RANGES[range] - 1) * DAY_MS).toISOString().slice(0, 10);
}
