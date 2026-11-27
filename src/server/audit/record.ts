import { connectToDatabase } from "@/server/db/connect";
import { isDuplicateKeyError } from "@/server/db/define-model";
import { AuditEvent, type ActorType, type AuditOutcome } from "@/server/db/models/AuditEvent";
import { auditHash, GENESIS_HASH, toPlain, type HashedFields } from "@/server/audit/hash";
import type { AuditAction } from "@/server/audit/actions";

export type AuditInput = {
  actor: { type: ActorType; id?: string; email?: string };
  action: AuditAction;
  product?: string;
  target?: { kind: string; id: string; label?: string };
  before?: unknown;
  after?: unknown;
  reason?: string;
  outcome?: AuditOutcome;
  context?: { ip?: string; userAgent?: string; requestId?: string };
};

const MAX_RETRIES = 8;

type RecordFields = HashedFields & {
  outcome: AuditOutcome;
  actor: { type: ActorType; id: string; email: string };
};

function fieldsFor(input: AuditInput, seq: number): RecordFields {
  return {
    seq,
    at: new Date(),
    actor: { type: input.actor.type, id: input.actor.id ?? "", email: input.actor.email ?? "" },
    action: input.action,
    product: input.product ?? "",
    target: { kind: input.target?.kind ?? "", id: input.target?.id ?? "", label: input.target?.label ?? "" },
    before: input.before === undefined ? null : toPlain(input.before),
    after: input.after === undefined ? null : toPlain(input.after),
    reason: input.reason ?? "",
    outcome: input.outcome ?? "ok",
    ip: input.context?.ip ?? "",
    userAgent: input.context?.userAgent ?? "",
    requestId: input.context?.requestId ?? "",
  };
}

export async function recordAudit(input: AuditInput): Promise<void> {
  await connectToDatabase();
  for (let attempt = 0; attempt < MAX_RETRIES; attempt += 1) {
    const head = await AuditEvent.findOne().sort({ seq: -1 }).select("seq hash").lean();
    const fields = fieldsFor(input, (head?.seq ?? 0) + 1);
    const prevHash = head?.hash ?? GENESIS_HASH;
    try {
      await AuditEvent.create({ ...fields, prevHash, hash: auditHash(prevHash, fields) });
      return;
    } catch (error) {
      if (!isDuplicateKeyError(error)) throw error;
    }
  }
  throw new Error("Could not append to the audit log after several attempts");
}
