import "server-only";
import { connectToDatabase } from "@/server/db/connect";
import { Admin } from "@/server/db/models/Admin";
import { AdminInvite } from "@/server/db/models/AdminInvite";
import { countAuditSince, listAuditEvents } from "@/server/audit/queries";
import { env } from "@/server/env";
import { listProducts } from "@/server/products/products.service";

const DAY_MS = 24 * 60 * 60 * 1000;

export async function loadOverview(options: { includeAudit: boolean; includeAdmins: boolean }) {
  await connectToDatabase();
  const since = new Date(Date.now() - DAY_MS);
  const [products, activeAdmins, openInvites, auditToday, recent] = await Promise.all([
    listProducts(),
    options.includeAdmins ? Admin.countDocuments({ status: "active" }) : null,
    options.includeAdmins ? AdminInvite.countDocuments({ acceptedAt: null, revokedAt: null, expiresAt: { $gt: new Date() } }) : null,
    options.includeAudit ? countAuditSince(since) : null,
    options.includeAudit ? listAuditEvents({}, 8) : null,
  ]);

  return {
    products,
    connected: products.filter((product) => product.connected).length,
    activeAdmins,
    openInvites,
    auditToday,
    recent: recent?.rows ?? [],
    signing: { configured: env.hasSigningKey, kid: env.hasSigningKey ? env.signingKey.kid : null },
  };
}
