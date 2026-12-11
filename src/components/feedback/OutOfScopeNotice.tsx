import { Layers } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import type { ProductKind } from "@/config/products";

const HINTS: Record<ProductKind, string> = {
  standalone: "Pick another product in the sidebar.",
  hosted: "Its customers are Quantalog workspaces, and their accounts and billing live there. Pick Quantalog in the sidebar to see them.",
};

export function OutOfScopeNotice({ product, what }: { product: { name: string; kind: ProductKind }; what: string }) {
  return (
    <Card>
      <EmptyState icon={Layers} title={`${product.name} has no ${what} of its own`} description={HINTS[product.kind]} />
    </Card>
  );
}
