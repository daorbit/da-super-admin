import { Layers } from "lucide-react";
import { ScopeButton } from "@/components/data/ScopeButton";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import type { ProductKind } from "@/config/products";
import { ALL_PRODUCTS } from "@/config/scope";

const HINTS: Record<ProductKind, string> = {
  standalone: "Pick another product in the sidebar, or show every product.",
  hosted: "Its customers are Quantalog workspaces, and their accounts and billing live there. Pick Quantalog in the sidebar to see them.",
};

export function OutOfScopeNotice({ product, what }: { product: { name: string; kind: ProductKind }; what: string }) {
  return (
    <Card>
      <EmptyState
        icon={Layers}
        title={`${product.name} has no ${what} of its own`}
        description={HINTS[product.kind]}
        action={
          <ScopeButton scopeKey={ALL_PRODUCTS} variant="default">
            Show All Products
          </ScopeButton>
        }
      />
    </Card>
  );
}
