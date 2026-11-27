import "server-only";
import type { PlatformUserDetail } from "@da-orbit/platform-connector";
import { after } from "next/server";
import type { LinkedAccountView } from "@/features/customers/components/LinkedAccountsCard";
import { recordAudit } from "@/server/audit/record";
import type { CurrentAdmin } from "@/server/auth/current-admin";
import type { ConnectorResult } from "@/server/connectors/client";
import { fetchUser } from "@/server/connectors/products-api";
import { linkedAccounts, syncAccounts } from "@/server/identity/linking";
import type { ProductView } from "@/server/products/products.service";
import { can } from "@/server/rbac/access";
import { requestContext } from "@/server/request-context";

export type UserDetailLoad =
  | { ok: true; detail: PlatformUserDetail; linked: LinkedAccountView[] }
  | { ok: false; result: Extract<ConnectorResult<PlatformUserDetail>, { ok: false }> };

export async function loadUserDetail(product: ProductView, admin: CurrentAdmin, id: string): Promise<UserDetailLoad> {
  const result = await fetchUser(product, admin, id);
  if (!result.ok) return { ok: false, result };

  const detail = result.data;
  await syncAccounts(product.key, [detail.user]);
  const [linked, context] = await Promise.all([linkedAccounts(product.key, detail.user.id), requestContext()]);
  after(() =>
    recordAudit({
      actor: { type: "admin", id: admin.id, email: admin.email },
      action: "customer.viewed",
      product: product.key,
      target: { kind: "user", id: detail.user.id, label: detail.user.email },
      context,
    }).catch((error) => console.error("audit write failed", error)),
  );

  return {
    ok: true,
    detail,
    linked: linked
      .filter((account) => can(admin.access, "users:read", account.productKey))
      .map((account) => ({
        productKey: account.productKey,
        externalId: account.externalId,
        planName: account.planName,
        lastActiveAt: account.lastActiveAt ? account.lastActiveAt.toISOString() : null,
      })),
  };
}
