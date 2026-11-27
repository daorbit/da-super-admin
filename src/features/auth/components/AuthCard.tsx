import { Box, Paper, Stack, Text, Title } from "@mantine/core";
import type { ReactNode } from "react";
import { BrandMark } from "@/components/layout/BrandMark";
import classes from "@/features/auth/components/auth.module.css";

export function AuthCard({ title, description, children }: { title: string; description?: ReactNode; children?: ReactNode }) {
  return (
    <Box component="main" className={classes.page}>
      <Stack className={classes.panel} gap="lg">
        <BrandMark />
        <Paper className={classes.card} p="xl" radius="lg" shadow="sm">
          <Title order={1} fz={20}>
            {title}
          </Title>
          {description && (
            <Text size="sm" c="dimmed" mt={6}>
              {description}
            </Text>
          )}
          {children && <Box mt="lg">{children}</Box>}
        </Paper>
      </Stack>
    </Box>
  );
}
