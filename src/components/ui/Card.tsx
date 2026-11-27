import { Box, Card as MantineCard, Group, Text, Title, type BoxProps } from "@mantine/core";
import type { ReactNode } from "react";
import classes from "@/components/ui/ui.module.css";

export function Card({ children, ...props }: BoxProps & { children: ReactNode; "aria-busy"?: boolean; "aria-label"?: string }) {
  return (
    <MantineCard component="section" {...props}>
      {children}
    </MantineCard>
  );
}

export function CardHeader({ title, description, actions }: { title: ReactNode; description?: ReactNode; actions?: ReactNode }) {
  return (
    <Group className={classes.cardHeader} justify="space-between" align="flex-start" wrap="nowrap" px="md" py="sm" gap="md">
      <Box miw={0}>
        <Title order={2}>{title}</Title>
        {description && (
          <Text size="sm" c="dimmed" mt={2}>
            {description}
          </Text>
        )}
      </Box>
      {actions && (
        <Group gap="xs" wrap="nowrap">
          {actions}
        </Group>
      )}
    </Group>
  );
}

export function CardBody({ children, ...props }: BoxProps & { children: ReactNode }) {
  return (
    <Box p="md" {...props}>
      {children}
    </Box>
  );
}
