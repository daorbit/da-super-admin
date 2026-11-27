import type { Segment } from "@/components/data/SegmentLinks";
import { hrefWith } from "@/lib/search-params";

export const ALL_STATUSES = "all";

export function productSegments(path: string, products: { key: string; name: string }[], keep: Record<string, string | undefined>): Segment[] {
  return products.map((product) => ({ key: product.key, label: product.name, href: hrefWith(path, { ...keep, product: product.key }) }));
}

export function statusSegments(path: string, statuses: Record<string, string>, keep: Record<string, string | undefined>): Segment[] {
  return [
    { key: ALL_STATUSES, label: "All", href: hrefWith(path, keep) },
    ...Object.entries(statuses).map(([key, label]) => ({ key, label, href: hrefWith(path, { ...keep, status: key }) })),
  ];
}

export function pickStatus(value: string | undefined, statuses: Record<string, string>) {
  return value && value in statuses ? value : undefined;
}
