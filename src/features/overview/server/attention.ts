import "server-only";
import type { BadgeTone } from "@/components/ui/Badge";
import { routes } from "@/config/site";
import { supportsActions } from "@/features/customers/server/action-access";
import { loadPxReviews } from "@/features/pexlora/server/queries";
import { hrefWith } from "@/lib/search-params";
import type { CurrentAdmin } from "@/server/auth/current-admin";
import { PEXLORA_KEY } from "@/server/connectors/product-admin";
import { fetchPayments } from "@/server/connectors/products-api";
import type { ProductView } from "@/server/products/products.service";
import { can } from "@/server/rbac/access";

export type AttentionKind = "connection" | "payments" | "reviews" | "maintenance";

export type AttentionItem = { key: string; kind: AttentionKind; tone: BadgeTone; title: string; detail: string; href: string; action: string };

const PAYMENT_SAMPLE = 50;

function connectionIssue(product: ProductView): AttentionItem | null {
  const href = routes.product(product.key);
  const base = { key: `connection:${product.key}`, kind: "connection" as const, href };
  if (!product.baseUrl) return { ...base, tone: "warning", title: `${product.name} isn't connected`, detail: "Set its API base URL to see its data here.", action: "Set Up" };
  if (product.lastHealth.ok === false) return { ...base, tone: "danger", title: `${product.name} failed its health check`, detail: product.lastHealth.error || "The product didn't answer the console.", action: "Check" };
  if (!product.connected) return { ...base, tone: "warning", title: `${product.name} hasn't been checked`, detail: "Run Check Connection to confirm the console can reach it.", action: "Check" };
  if (product.status === "maintenance") return { ...base, key: `maintenance:${product.key}`, kind: "maintenance", tone: "warning", title: `${product.name} is in maintenance`, detail: "Customers see a maintenance message.", action: "Open" };
  return null;
}

async function failedPayments(product: ProductView, admin: CurrentAdmin, since: Date): Promise<AttentionItem | null> {
  if (!product.connected || !product.capabilities.includes("payments") || !can(admin.access, "payments:read", product.key)) return null;
  const result = await fetchPayments(product, admin, { status: "failed", limit: PAYMENT_SAMPLE });
  if (!result.ok) return null;
  const recent = result.data.items.filter((payment) => new Date(payment.createdAt) >= since);
  if (!recent.length) return null;
  const count = recent.length === PAYMENT_SAMPLE ? `${PAYMENT_SAMPLE}+` : String(recent.length);
  return {
    key: `payments:${product.key}`,
    kind: "payments",
    tone: "danger",
    title: `${count} failed payment${recent.length === 1 ? "" : "s"}`,
    detail: `${product.name} orders that didn't go through`,
    href: hrefWith(routes.payments, { status: "failed" }),
    action: "Review",
  };
}

async function reviewsWaiting(product: ProductView, admin: CurrentAdmin): Promise<AttentionItem | null> {
  if (product.key !== PEXLORA_KEY || !supportsActions(product) || !product.capabilities.includes("reviews") || !can(admin.access, "users:read", product.key)) return null;
  const result = await loadPxReviews(admin, { filter: "pending", page: 1 });
  const waiting = result.ok ? result.data.counts.pending : 0;
  if (!waiting) return null;
  return {
    key: `reviews:${product.key}`,
    kind: "reviews",
    tone: "warning",
    title: `${waiting} review${waiting === 1 ? "" : "s"} waiting`,
    detail: `${product.name} comments to publish or hide`,
    href: hrefWith(routes.pexlora.reviews, { filter: "pending" }),
    action: "Moderate",
  };
}

export async function attentionItems(products: ProductView[], admin: CurrentAdmin, since: Date): Promise<AttentionItem[]> {
  const checks = await Promise.all(products.flatMap((product) => [failedPayments(product, admin, since), reviewsWaiting(product, admin)]));
  const connection = products.map(connectionIssue);
  const order: Record<BadgeTone, number> = { danger: 0, warning: 1, accent: 2, neutral: 3, success: 4 };
  return [...connection, ...checks].filter((item): item is AttentionItem => item !== null).sort((a, b) => order[a.tone] - order[b.tone]);
}
