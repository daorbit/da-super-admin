"use client";

import { RefreshCw } from "lucide-react";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useAdminAction } from "@/hooks/useAdminAction";
import type { ActionState } from "@/lib/action-state";

export function CheckConnectionButton({ action }: { action: () => Promise<ActionState> }) {
  const { submit } = useAdminAction(action);
  return (
    <form action={submit}>
      <SubmitButton leftSection={<RefreshCw size={15} />}>Check Connection</SubmitButton>
    </form>
  );
}
