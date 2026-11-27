"use client";

import { Button, Popover, ScrollArea, Stack, Text } from "@mantine/core";
import { Eye } from "lucide-react";
import classes from "@/components/ui/ui.module.css";

type AuditChangeProps = { before: unknown; after: unknown; reason: string; ip: string; seq: number };

function Block({ label, value }: { label: string; value: unknown }) {
  return (
    <div>
      <Text size="xs" c="dimmed" mb={4}>
        {label}
      </Text>
      <pre className={classes.code}>{JSON.stringify(value, null, 2)}</pre>
    </div>
  );
}

export function AuditChange({ before, after, reason, ip, seq }: AuditChangeProps) {
  const hasChange = before !== null || after !== null;
  if (!hasChange && !reason && !ip) {
    return (
      <Text size="sm" c="dimmed">
        —
      </Text>
    );
  }

  return (
    <Popover width={360} position="bottom-start" shadow="md" withArrow>
      <Popover.Target>
        <Button variant="subtle" color="gray" size="compact-xs" leftSection={<Eye size={13} />}>
          View
        </Button>
      </Popover.Target>
      <Popover.Dropdown>
        <ScrollArea.Autosize mah={320}>
          <Stack gap="sm">
            {before !== null && <Block label="Before" value={before} />}
            {after !== null && <Block label="After" value={after} />}
            <Text size="xs" c="dimmed">
              {[reason && `Reason: ${reason}`, ip && `IP ${ip}`, `Event #${seq}`].filter(Boolean).join(" · ")}
            </Text>
          </Stack>
        </ScrollArea.Autosize>
      </Popover.Dropdown>
    </Popover>
  );
}
