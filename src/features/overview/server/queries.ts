import "server-only";
import { listAuditEvents } from "@/server/audit/queries";
import { cachedProducts } from "@/server/products/cached";

const RECENT_AUDIT_ROWS = 40;

export async function loadOverview(options: { includeAudit: boolean }) {
  const [products, recent] = await Promise.all([cachedProducts(), options.includeAudit ? listAuditEvents({}, RECENT_AUDIT_ROWS) : null]);
  return { products, recent: recent?.rows ?? [] };
}
