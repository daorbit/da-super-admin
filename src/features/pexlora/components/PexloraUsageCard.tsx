import { SimpleGrid } from "@mantine/core";
import { RotateCcw } from "lucide-react";
import { ConfirmActionButton } from "@/components/forms/ConfirmActionButton";
import { Card, CardBody, CardFooter, CardHeader } from "@/components/ui/Card";
import { UsageBar } from "@/components/ui/UsageBar";
import { pexloraCopy } from "@/features/pexlora/copy";
import { resetPxUsageAction } from "@/features/pexlora/server/actions";
import type { PxUser } from "@/features/pexlora/types";
import { formatCount } from "@/lib/format";

const limitLabel = (label: string, custom: number | null) => `${label} · ${custom === null ? "default" : "custom"} limit`;

export function PexloraUsageCard({ user, canReset }: { user: PxUser; canReset: boolean }) {
  return (
    <Card>
      <CardHeader title={pexloraCopy.usageTitle} description={pexloraCopy.usageDescription} />
      <CardBody>
        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="lg">
          <UsageBar label={limitLabel("Files", user.custom.files)} used={user.usage.files} limit={user.limits.files} format={formatCount} />
          <UsageBar label={limitLabel("Orbit AI requests", user.custom.ai)} used={user.usage.ai} limit={user.limits.ai} format={formatCount} />
        </SimpleGrid>
      </CardBody>
      {canReset && (
        <CardFooter>
          <ConfirmActionButton
            action={resetPxUsageAction}
            values={{ userId: user.id, label: user.email }}
            label="Reset Today's Usage"
            icon={<RotateCcw size={14} />}
            title="Reset today's usage?"
            description={pexloraCopy.usageReset(user.email)}
            confirmLabel="Reset Usage"
          />
        </CardFooter>
      )}
    </Card>
  );
}
