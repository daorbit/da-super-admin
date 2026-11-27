"use server";

import { fail, ok, type ActionState } from "@/lib/action-state";
import { formatCount } from "@/lib/format";
import { guarded } from "@/server/actions/guarded";
import { verifyAuditChain } from "@/server/audit/verify-chain";

export async function checkAuditChain(): Promise<ActionState> {
  return guarded({ permission: "audit:read" }, async () => {
    const report = await verifyAuditChain();
    if (report.ok) return ok(`Audit log intact: ${formatCount(report.checked)} events verified.`);
    return fail(`The audit log was altered at event #${report.brokenAtSeq}. Investigate before trusting later entries.`);
  });
}
