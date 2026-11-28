"use client";

import { Box, Group, Text, Textarea } from "@mantine/core";
import { Ban, CircleCheck, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { ConfirmActionButton } from "@/components/forms/ConfirmActionButton";
import { Card, CardHeader } from "@/components/ui/Card";
import uiClasses from "@/components/ui/ui.module.css";
import { routes } from "@/config/site";
import { changeUserStatusAction, deleteUserAction } from "@/features/customers/server/user-actions";
import { pexloraCopy } from "@/features/pexlora/copy";
import type { PxUser } from "@/features/pexlora/types";

function DangerRow({ title, detail, children }: { title: string; detail: string; children: ReactNode }) {
  return (
    <Group justify="space-between" wrap="nowrap" gap="md" px="md" py="sm">
      <Box miw={0}>
        <Text size="sm" fw={600}>
          {title}
        </Text>
        <Text size="xs" c="dimmed">
          {detail}
        </Text>
      </Box>
      {children}
    </Group>
  );
}

type PexloraDangerZoneProps = { productKey: string; user: PxUser; canSuspend: boolean; canDelete: boolean };

export function PexloraDangerZone({ productKey, user, canSuspend, canDelete }: PexloraDangerZoneProps) {
  const router = useRouter();
  const protectedAccount = user.owner || user.role === "super_admin";
  const suspended = user.status === "suspended";
  const values = { productKey, userId: user.id, label: user.email };

  return (
    <Card className={uiClasses.dangerCard}>
      <CardHeader title="Danger zone" description="Both are recorded in the audit log." />
      {protectedAccount ? (
        <Text size="sm" c="dimmed" p="md">
          {pexloraCopy.deleteLocked}
        </Text>
      ) : (
        <Box className={uiClasses.divided}>
          {canSuspend && (
            <DangerRow title={suspended ? "Reactivate account" : "Suspend account"} detail={suspended ? "They can sign in again straight away." : "Signs them out now. Their data is kept."}>
              <ConfirmActionButton
                action={changeUserStatusAction}
                values={{ ...values, status: suspended ? "active" : "suspended" }}
                label={suspended ? "Reactivate" : "Suspend"}
                icon={suspended ? <CircleCheck size={14} /> : <Ban size={14} />}
                title={suspended ? "Reactivate this account?" : "Suspend this account?"}
                description={suspended ? `${user.email} can sign in again straight away.` : `${user.email} is signed out of every device and can't sign in until you reactivate the account.`}
                confirmLabel={suspended ? "Reactivate" : "Suspend"}
                danger={!suspended}
                size="sm"
              >
                {!suspended && <Textarea name="reason" label="Reason" description="Kept with the audit entry. Not sent to them." maxLength={300} autosize minRows={2} />}
              </ConfirmActionButton>
            </DangerRow>
          )}
          {canDelete && (
            <DangerRow title={pexloraCopy.deleteTitle} detail="You'll type their email to confirm.">
              <ConfirmActionButton
                action={deleteUserAction}
                values={values}
                label="Delete"
                icon={<Trash2 size={14} />}
                title="Delete this account?"
                description={pexloraCopy.deleteDescription}
                confirmLabel="Delete Account"
                confirmText={user.email}
                onSuccess={() => router.push(routes.users)}
                variant="filled"
                danger
                size="sm"
              />
            </DangerRow>
          )}
        </Box>
      )}
    </Card>
  );
}
