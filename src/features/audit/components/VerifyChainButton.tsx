"use client";

import { ShieldCheck } from "lucide-react";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { checkAuditChain } from "@/features/audit/server/actions";
import { useAdminAction } from "@/hooks/useAdminAction";

export function VerifyChainButton() {
  const { submit } = useAdminAction(checkAuditChain);
  return (
    <form action={submit}>
      <SubmitButton variant="default" leftSection={<ShieldCheck size={16} />}>
        Verify Integrity
      </SubmitButton>
    </form>
  );
}
