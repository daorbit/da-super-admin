import { Box, Paper, Text } from "@mantine/core";
import type { ReactNode } from "react";
import classes from "@/components/ui/ui.module.css";

export function StatGroup({ children, label }: { children: ReactNode; label: string }) {
  return (
    <Paper component="section" aria-label={label} className={classes.statGroup}>
      {children}
    </Paper>
  );
}

export function Stat({ label, value, detail }: { label: string; value: ReactNode; detail?: ReactNode }) {
  return (
    <Box className={classes.statCell} px="lg" py="md">
      <Text size="sm" c="dimmed" fw={500}>
        {label}
      </Text>
      <Text className="tabular" fz={28} fw={600} lh={1.2} mt={8}>
        {value}
      </Text>
      {detail && (
        <Text size="xs" c="dimmed" mt={6}>
          {detail}
        </Text>
      )}
    </Box>
  );
}
