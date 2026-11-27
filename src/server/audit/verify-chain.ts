import { connectToDatabase } from "@/server/db/connect";
import { AuditEvent } from "@/server/db/models/AuditEvent";
import { auditHash, GENESIS_HASH, type HashedFields } from "@/server/audit/hash";

const BATCH = 500;

export type ChainReport = { ok: true; checked: number } | { ok: false; checked: number; brokenAtSeq: number };

export async function verifyAuditChain(): Promise<ChainReport> {
  await connectToDatabase();
  let prevHash = GENESIS_HASH;
  let expectedSeq = 1;
  let checked = 0;

  for (;;) {
    const rows = await AuditEvent.find({ seq: { $gte: expectedSeq } }).sort({ seq: 1 }).limit(BATCH).lean();
    if (!rows.length) return { ok: true, checked };

    for (const row of rows) {
      const fields: HashedFields = {
        seq: row.seq,
        at: row.at,
        actor: { type: row.actor?.type ?? "", id: row.actor?.id ?? "", email: row.actor?.email ?? "" },
        action: row.action,
        product: row.product ?? "",
        target: { kind: row.target?.kind ?? "", id: row.target?.id ?? "", label: row.target?.label ?? "" },
        before: row.before ?? null,
        after: row.after ?? null,
        reason: row.reason ?? "",
        outcome: row.outcome ?? "ok",
        ip: row.ip ?? "",
        userAgent: row.userAgent ?? "",
        requestId: row.requestId ?? "",
      };
      const valid = row.seq === expectedSeq && row.prevHash === prevHash && row.hash === auditHash(prevHash, fields);
      if (!valid) return { ok: false, checked, brokenAtSeq: expectedSeq };
      prevHash = row.hash;
      expectedSeq += 1;
      checked += 1;
    }
  }
}
