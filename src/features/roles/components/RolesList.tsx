"use client";

import { PLATFORM_PERMISSIONS } from "@da-orbit/platform-connector";
import { Badge, Box, Group, Text, ThemeIcon, UnstyledButton } from "@mantine/core";
import { ChevronRight, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import classes from "@/components/ui/ui.module.css";
import { routes } from "@/config/site";

export type RoleListItem = { id: string; name: string; description: string; system: boolean; permissionCount: number; assignedCount: number };

export function RolesList({ roles }: { roles: RoleListItem[] }) {
  return (
    <Card>
      <Box className={classes.divided}>
        {roles.map((role) => (
          <UnstyledButton key={role.id} component={Link} href={routes.role(role.id)} className={classes.rowLink}>
            <ThemeIcon variant="light" color={role.system ? "brand" : "gray"} size={34} radius="md">
              <ShieldCheck size={17} />
            </ThemeIcon>
            <Box flex={1} miw={0}>
              <Group gap={8}>
                <Text size="sm" fw={500}>
                  {role.name}
                </Text>
                {role.system && (
                  <Badge size="sm" color="gray">
                    System
                  </Badge>
                )}
              </Group>
              {role.description && (
                <Text size="xs" c="dimmed" truncate>
                  {role.description}
                </Text>
              )}
            </Box>
            <Text size="xs" c="dimmed" className="tabular" visibleFrom="sm">
              {role.permissionCount} of {PLATFORM_PERMISSIONS.length} permissions
            </Text>
            <Text size="xs" c="dimmed" className="tabular" w={80} ta="right">
              {role.assignedCount} {role.assignedCount === 1 ? "person" : "people"}
            </Text>
            <ChevronRight size={16} />
          </UnstyledButton>
        ))}
      </Box>
    </Card>
  );
}
