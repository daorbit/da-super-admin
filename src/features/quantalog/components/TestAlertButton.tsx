"use client";

import { Button } from "@mantine/core";
import { Send } from "lucide-react";
import { useTransition } from "react";
import { testOpsAlertAction } from "@/features/quantalog/server/actions";
import { notify } from "@/lib/notify";

export function TestAlertButton() {
  const [pending, startTransition] = useTransition();
  const send = () =>
    startTransition(async () => {
      const result = await testOpsAlertAction();
      if (result.status === "success") notify.success(result.message);
      else if (result.status === "error") notify.error(result.message);
    });

  return (
    <Button variant="default" leftSection={<Send size={14} />} loading={pending} onClick={send}>
      Send Test
    </Button>
  );
}
