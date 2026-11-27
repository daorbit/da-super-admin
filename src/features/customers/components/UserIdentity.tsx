import type { PlatformUser } from "@da-orbit/platform-connector";
import { Group, Stack, Text, Title } from "@mantine/core";
import { Badge } from "@/components/ui/Badge";
import { ProductMark } from "@/components/ui/ProductMark";
import { PlanBadge } from "@/features/customers/components/PlanBadge";
import { UserAvatar } from "@/components/ui/UserAvatar";

type UserIdentityProps = { user: PlatformUser; product: { key: string; name: string }; compact?: boolean };

export function UserIdentity({ user, product, compact = false }: UserIdentityProps) {
  return (
    <Group gap="md" wrap="nowrap" align="flex-start" miw={0}>
      <UserAvatar src={user.avatarUrl} name={user.name || user.email} size={compact ? 44 : 56} fz={compact ? "md" : "lg"} />
      <Stack gap={6} miw={0}>
        <div>
          <Title order={compact ? 2 : 1} fz={compact ? "lg" : undefined} lineClamp={1}>
            {user.name || user.email}
          </Title>
          <Text size="sm" c="dimmed" truncate>
            {user.email}
          </Text>
        </div>
        <Group gap={6}>
          <Badge>
            <Group component="span" gap={6} wrap="nowrap">
              <ProductMark productKey={product.key} name={product.name} size={14} />
              {product.name}
            </Group>
          </Badge>
          <PlanBadge plan={user.plan} />
          {user.status !== "active" && <Badge tone="warning">{user.status}</Badge>}
        </Group>
      </Stack>
    </Group>
  );
}
