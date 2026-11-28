import { Group, Text } from "@mantine/core";
import { Badge } from "@/components/ui/Badge";
import { PX_PLAN_LABELS, type PxUser } from "@/features/pexlora/types";
import { formatDate } from "@/lib/format";

export function PxRoleBadges({ user }: { user: PxUser }) {
  return (
    <Group gap={4} wrap="nowrap">
      <Badge tone={user.role === "super_admin" ? "accent" : "neutral"}>{user.role === "super_admin" ? "Super admin" : "User"}</Badge>
      {user.owner && <Badge tone="warning">Owner</Badge>}
    </Group>
  );
}

export function PxPlanBadge({ user, showEnd = true }: { user: PxUser; showEnd?: boolean }) {
  if (user.plan)
    return (
      <div>
        <Badge tone="accent">{PX_PLAN_LABELS[user.plan.id] ?? "Pro"}</Badge>
        {showEnd && user.plan.expiresAt && (
          <Text size="xs" c="dimmed" mt={2}>
            Ends {formatDate(user.plan.expiresAt)}
          </Text>
        )}
      </div>
    );
  return <Badge tone={user.lapsedPlan ? "danger" : "neutral"}>{user.lapsedPlan ? "Pro (expired)" : "Free"}</Badge>;
}

export function PxSignInBadges({ user }: { user: PxUser }) {
  return (
    <Group gap={4} wrap="nowrap">
      {user.hasGoogle && <Badge>Google</Badge>}
      {user.hasPassword && <Badge>Email</Badge>}
    </Group>
  );
}
