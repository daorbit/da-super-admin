import { AUDIT_PAGE_SIZE } from "@/config/site";
import { connectToDatabase } from "@/server/db/connect";
import { AuditEvent, type AuditOutcome } from "@/server/db/models/AuditEvent";

export type AuditFilters = {
  before?: number;
  action?: string;
  actorId?: string;
  product?: string;
  outcome?: AuditOutcome;
};

export type AuditRow = {
  id: string;
  seq: number;
  at: Date;
  actor: { type: string; id: string; email: string };
  action: string;
  product: string;
  target: { kind: string; id: string; label: string };
  before: unknown;
  after: unknown;
  reason: string;
  outcome: AuditOutcome;
  ip: string;
};

export async function listAuditEvents(filters: AuditFilters, limit = AUDIT_PAGE_SIZE) {
  await connectToDatabase();
  const query: Record<string, unknown> = {};
  if (filters.before) query.seq = { $lt: filters.before };
  if (filters.action) query.action = filters.action;
  if (filters.actorId) query["actor.id"] = filters.actorId;
  if (filters.product) query.product = filters.product;
  if (filters.outcome) query.outcome = filters.outcome;

  const rows = await AuditEvent.find(query)
    .sort({ seq: -1 })
    .limit(limit + 1)
    .select("seq at actor action product target before after reason outcome ip")
    .lean();

  const page = rows.slice(0, limit).map<AuditRow>((row) => ({
    id: String(row._id),
    seq: row.seq,
    at: row.at,
    actor: { type: row.actor?.type ?? "", id: row.actor?.id ?? "", email: row.actor?.email ?? "" },
    action: row.action,
    product: row.product ?? "",
    target: { kind: row.target?.kind ?? "", id: row.target?.id ?? "", label: row.target?.label ?? "" },
    before: row.before ?? null,
    after: row.after ?? null,
    reason: row.reason ?? "",
    outcome: row.outcome as AuditOutcome,
    ip: row.ip ?? "",
  }));

  return { rows: page, nextBefore: rows.length > limit ? page[page.length - 1]?.seq ?? null : null };
}

export async function countAuditSince(since: Date) {
  await connectToDatabase();
  return AuditEvent.countDocuments({ at: { $gte: since } });
}
