import { SegmentLinks } from "@/components/data/SegmentLinks";
import { routes } from "@/config/site";
import { ALL_STATUSES, paramSegments } from "@/features/customers/segments";
import { PX_USAGE_PARAM, PX_USAGE_RANGE_LABELS, type PxUsageRange } from "@/features/pexlora/usage-range";

type PexloraRangeLinksProps = { productKey: string; userId: string; range?: PxUsageRange; label: string };

export function PexloraRangeLinks({ productKey, userId, range, label }: PexloraRangeLinksProps) {
  const segments = paramSegments(routes.user(productKey, userId), PX_USAGE_PARAM, PX_USAGE_RANGE_LABELS, {}, "All time");
  return <SegmentLinks label={label} active={range ?? ALL_STATUSES} segments={segments} keepScroll />;
}
