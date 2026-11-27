import { Badge } from "@/components/ui/Badge";
import { STATUS_LABELS, type ProductStatus } from "@/config/products";
import { productStatusTone } from "@/features/products/status";

export function ProductStatusBadge({ status }: { status: ProductStatus }) {
  return (
    <Badge tone={productStatusTone(status)} dot>
      {STATUS_LABELS[status]}
    </Badge>
  );
}
