import type { Segment } from "@/components/data/SegmentLinks";
import { hrefWith } from "@/lib/search-params";

export const ALL_STATUSES = "all";

export function paramSegments(path: string, name: string, options: Record<string, string>, keep: Record<string, string | undefined>, allLabel = "All"): Segment[] {
  return [
    { key: ALL_STATUSES, label: allLabel, href: hrefWith(path, keep) },
    ...Object.entries(options).map(([key, label]) => ({ key, label, href: hrefWith(path, { ...keep, [name]: key }) })),
  ];
}

export function statusSegments(path: string, statuses: Record<string, string>, keep: Record<string, string | undefined>): Segment[] {
  return paramSegments(path, "status", statuses, keep);
}

export function pickStatus(value: string | undefined, statuses: Record<string, string>) {
  return value && value in statuses ? value : undefined;
}
