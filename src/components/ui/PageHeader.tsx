import { Box, Group, Text, Title } from "@mantine/core";
import type { ReactNode } from "react";
import { RefreshButton } from "@/components/ui/RefreshButton";

type PageHeaderProps = { title: string; description?: ReactNode; actions?: ReactNode; refreshable?: boolean };

export function PageHeader({ title, description, actions, refreshable = false }: PageHeaderProps) {
  return (
    <Group justify="space-between" align="flex-end" gap="md" wrap="wrap">
      <Box miw={0}>
        <Title order={1}>{title}</Title>
        {description && (
          <Text component="div" size="sm" c="dimmed" mt={6}>
            {description}
          </Text>
        )}
      </Box>
      {(actions || refreshable) && (
        <Group gap="xs">
          {actions}
          {refreshable && <RefreshButton />}
        </Group>
      )}
    </Group>
  );
}
