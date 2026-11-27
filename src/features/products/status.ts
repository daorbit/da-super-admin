import type { BadgeTone } from "@/components/ui/Badge";
import type { ProductStatus } from "@/config/products";

const TONES: Record<ProductStatus, BadgeTone> = {
  active: "success",
  maintenance: "warning",
  disabled: "neutral",
};

export function productStatusTone(status: ProductStatus): BadgeTone {
  return TONES[status];
}
