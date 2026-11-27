import type { ReactNode } from "react";
import { ConsoleShell } from "@/components/layout/ConsoleShell";
import { navFor } from "@/config/navigation";
import { StepUpProvider } from "@/features/auth/components/StepUpProvider";
import { requireCurrentAdmin } from "@/server/auth/current-admin";
import { can, heldPermissions } from "@/server/rbac/access";
import { listProducts } from "@/server/products/products.service";
import { currentScope } from "@/server/products/scope";

export default async function ConsoleLayout({ children }: { children: ReactNode }) {
  const admin = await requireCurrentAdmin();
  const held = heldPermissions(admin.access);

  const [all, scope] = await Promise.all([listProducts(), currentScope(admin)]);
  const sections = navFor(scope?.key ?? null)
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => !item.permission || held.has(item.permission)),
    }))
    .filter((section) => section.items.length > 0);
  const products = all
    .filter((product) => can(admin.access, "products:read", product.key))
    .map((product) => ({ key: product.key, name: product.name, status: product.status }));

  const shellAdmin = {
    name: admin.name,
    email: admin.email,
    roles: [...new Set(admin.access.grants.map((grant) => grant.roleName))],
  };

  return (
    <StepUpProvider>
      <ConsoleShell admin={shellAdmin} sections={sections} products={products} scopeKey={scope?.key ?? null}>
        {children}
      </ConsoleShell>
    </StepUpProvider>
  );
}
