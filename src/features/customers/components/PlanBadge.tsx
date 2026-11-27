import type { PlanSummary } from "@da-orbit/platform-connector";
import { Text } from "@mantine/core";
import { Badge, type BadgeTone } from "@/components/ui/Badge";

const TONES: Record<PlanSummary["status"], BadgeTone> = { active: "accent", lifetime: "accent", expired: "neutral" };
const SUFFIX: Record<PlanSummary["status"], string> = { active: "", lifetime: " · lifetime", expired: " · expired" };

export function PlanBadge({ plan }: { plan: PlanSummary | null }) {
  if (!plan) {
    return (
      <Text size="sm" c="dimmed">
        Free
      </Text>
    );
  }
  return (
    <Badge tone={TONES[plan.status]}>
      {plan.name}
      {SUFFIX[plan.status]}
    </Badge>
  );
}
