import { Paper, Text } from "@mantine/core";
import type { ReactNode } from "react";
import classes from "@/components/ui/ui.module.css";

export function Stat({ label, value, detail }: { label: string; value: ReactNode; detail?: ReactNode }) {
  return (
    <Paper className={classes.stat} p="md">
      <Text size="sm" c="dimmed">
        {label}
      </Text>
      <Text className="tabular" fz={24} fw={600} lh={1.25} mt={6}>
        {value}
      </Text>
      {detail && (
        <Text size="xs" c="dimmed" mt={4}>
          {detail}
        </Text>
      )}
    </Paper>
  );
}
