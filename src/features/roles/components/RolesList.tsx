import { PLATFORM_PERMISSIONS } from "@da-orbit/platform-connector";
import { Group, Stack, Text } from "@mantine/core";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import classes from "@/components/ui/ui.module.css";
import { routes } from "@/config/site";
import { hrefWith } from "@/lib/search-params";

export type RoleListItem = { id: string; name: string; description: string; system: boolean; permissionCount: number; assignedCount: number };

export function RolesList({ roles, activeId }: { roles: RoleListItem[]; activeId?: string }) {
  return (
    <Stack gap="xs" component="nav" aria-label="Roles">
      {roles.map((role) => {
        const current = role.id === activeId;
        return (
          <Link
            key={role.id}
            href={hrefWith(routes.roles, { role: role.id })}
            className={classes.choiceLink}
            data-checked={current || undefined}
            aria-current={current ? "page" : undefined}
          >
            <Group justify="space-between" gap="xs" wrap="nowrap">
              <Text size="sm" fw={600} truncate>
                {role.name}
              </Text>
              <Text size="xs" c="dimmed" className="tabular">
                {role.assignedCount} {role.assignedCount === 1 ? "person" : "people"}
              </Text>
            </Group>
            {role.description && (
              <Text size="xs" c="dimmed" mt={4} lineClamp={2}>
                {role.description}
              </Text>
            )}
            <Group gap="xs" mt={8}>
              <Badge tone={role.system ? "neutral" : "accent"}>{role.system ? "System role" : "Custom role"}</Badge>
              <Text size="xs" c="dimmed" className="tabular">
                {role.permissionCount} of {PLATFORM_PERMISSIONS.length} permissions
              </Text>
            </Group>
          </Link>
        );
      })}
    </Stack>
  );
}
