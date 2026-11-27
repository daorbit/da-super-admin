import { AUDIT_OUTCOMES, type AuditOutcome } from "@/server/db/models/AuditEvent";
import { isAuditAction } from "@/server/audit/actions";
import type { AuditFilters } from "@/server/audit/queries";

type SearchParams = Record<string, string | string[] | undefined>;

function single(params: SearchParams, name: string) {
  const value = params[name];
  return typeof value === "string" ? value : undefined;
}

export function readAuditFilters(params: SearchParams, productKeys: string[]): AuditFilters {
  const action = single(params, "action");
  const outcome = single(params, "outcome");
  const product = single(params, "product");
  const before = Number(single(params, "before"));
  return {
    action: isAuditAction(action) ? action : undefined,
    outcome: AUDIT_OUTCOMES.includes(outcome as AuditOutcome) ? (outcome as AuditOutcome) : undefined,
    product: product && productKeys.includes(product) ? product : undefined,
    before: Number.isInteger(before) && before > 0 ? before : undefined,
  };
}

export function olderPageHref(filters: AuditFilters, before: number) {
  const params = new URLSearchParams();
  if (filters.action) params.set("action", filters.action);
  if (filters.outcome) params.set("outcome", filters.outcome);
  if (filters.product) params.set("product", filters.product);
  params.set("before", String(before));
  return `?${params.toString()}`;
}
