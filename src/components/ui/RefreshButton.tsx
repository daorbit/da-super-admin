"use client";

import { ActionIcon, Tooltip } from "@mantine/core";
import { RotateCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import classes from "@/components/ui/ui.module.css";

export function RefreshButton({ label = "Refresh data" }: { label?: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <Tooltip label={pending ? "Refreshing…" : label}>
      <ActionIcon variant="default" size="lg" aria-label={label} aria-busy={pending} onClick={() => startTransition(() => router.refresh())} disabled={pending}>
        <RotateCw size={16} className={pending ? classes.spin : undefined} />
      </ActionIcon>
    </Tooltip>
  );
}
