import { Stack } from "@mantine/core";
import { Boxes } from "lucide-react";
import type { Metadata } from "next";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { ProductsTable } from "@/features/products/components/ProductsTable";
import { requirePermission } from "@/server/auth/current-admin";
import { can } from "@/server/rbac/access";
import { listProducts } from "@/server/products/products.service";
import { currentScope, withinScope } from "@/server/products/scope";

export const metadata: Metadata = { title: "Products" };

export default async function ProductsPage() {
  const admin = await requirePermission("products:read");
  const [all, scope] = await Promise.all([listProducts(), currentScope(admin)]);
  const products = withinScope(
    all.filter((product) => can(admin.access, "products:read", product.key)),
    scope,
  );
  const names = Object.fromEntries(all.map((product) => [product.key, product.name]));

  return (
    <Stack gap="lg">
      <PageHeader title="Products" description="Every DA Orbit product this console manages." />
      <Card>
        {products.length ? (
          <ProductsTable products={products} names={names} />
        ) : (
          <EmptyState icon={Boxes} title="No products yet" description="Run npm run db:seed to register Quantalog, Pexlora, DA Forms and Invoicing." />
        )}
      </Card>
    </Stack>
  );
}
