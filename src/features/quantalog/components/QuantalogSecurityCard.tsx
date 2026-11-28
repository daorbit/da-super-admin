"use client";

import { Box, Group, Text } from "@mantine/core";
import { KeyRound, LockOpen } from "lucide-react";
import type { ReactNode } from "react";
import { ConfirmActionButton } from "@/components/forms/ConfirmActionButton";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader } from "@/components/ui/Card";
import uiClasses from "@/components/ui/ui.module.css";
import type { ActionUser } from "@/features/customers/components/UserActionDialogs";
import { ImpersonateButton } from "@/features/customers/components/ImpersonateButton";
import { resetScreenLockAction, resetTwoFactorAction } from "@/features/customers/server/user-actions";

function SecurityRow({ title, on, children }: { title: string; on?: boolean; children?: ReactNode }) {
  return (
    <Group justify="space-between" wrap="nowrap" gap="md" px="md" py="sm">
      <Group gap="xs" wrap="nowrap" miw={0}>
        <Text size="sm" fw={600}>
          {title}
        </Text>
        {on !== undefined && <Badge tone={on ? "success" : "neutral"}>{on ? "On" : "Off"}</Badge>}
      </Group>
      {children}
    </Group>
  );
}

type QuantalogSecurityCardProps = {
  productKey: string;
  user: ActionUser;
  twoFactorOn: boolean;
  screenLockOn: boolean;
  canReset: boolean;
  canImpersonate: boolean;
};

export function QuantalogSecurityCard({ productKey, user, twoFactorOn, screenLockOn, canReset, canImpersonate }: QuantalogSecurityCardProps) {
  const values = { productKey, userId: user.id, label: user.email };
  return (
    <Card>
      <CardHeader title="Sign-in and security" description="Each reset emails them." />
      <Box className={uiClasses.divided}>
        <SecurityRow title="Two-step sign-in" on={twoFactorOn}>
          {canReset && twoFactorOn && (
            <ConfirmActionButton
              action={resetTwoFactorAction}
              values={values}
              label="Turn Off"
              icon={<KeyRound size={14} />}
              title="Turn off two-step sign-in?"
              description={`${user.email} can sign in with just their password until they set it up again.`}
              confirmLabel="Turn Off"
              danger
              size="sm"
            />
          )}
        </SecurityRow>
        <SecurityRow title="Screen lock and PIN" on={screenLockOn}>
          {canReset && screenLockOn && (
            <ConfirmActionButton
              action={resetScreenLockAction}
              values={values}
              label="Reset"
              icon={<LockOpen size={14} />}
              title="Reset screen lock and PIN?"
              description={`This clears ${user.email}'s PIN and unlocks their screen now.`}
              confirmLabel="Reset"
              size="sm"
            />
          )}
        </SecurityRow>
        {canImpersonate && (
          <SecurityRow title="Open as this user">
            <ImpersonateButton productKey={productKey} user={user} />
          </SecurityRow>
        )}
      </Box>
    </Card>
  );
}
