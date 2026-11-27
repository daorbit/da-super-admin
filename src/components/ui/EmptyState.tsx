import { Stack, Text, ThemeIcon } from "@mantine/core";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
};

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <Stack align="center" gap={6} px="lg" py={48} ta="center">
      <ThemeIcon variant="light" color="gray" size={44} radius="xl">
        <Icon size={20} />
      </ThemeIcon>
      <Text fw={500} mt={4}>
        {title}
      </Text>
      {description && (
        <Text size="sm" c="dimmed" maw={420}>
          {description}
        </Text>
      )}
      {action && <Stack mt="xs">{action}</Stack>}
    </Stack>
  );
}
