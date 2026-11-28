"use client";

import { NumberInput, SimpleGrid } from "@mantine/core";
import { Crown, Gauge, RotateCcw } from "lucide-react";
import { useState } from "react";
import { ActionDialog } from "@/components/forms/ActionDialog";
import { SegmentedField } from "@/components/forms/SegmentedField";
import { RowIcon } from "@/features/customers/components/UserRowActions";
import { pexloraCopy, PX_ROLE_OPTIONS } from "@/features/pexlora/copy";
import { changePxRoleAction, resetPxUsageAction, setPxLimitsAction } from "@/features/pexlora/server/actions";
import type { PxUser } from "@/features/pexlora/types";

export type PexloraExtrasAllowed = { limits: boolean; roles: boolean };

type DialogKey = "limits" | "usage" | "role";

export function PexloraRowExtras({ user, allowed, off }: { user: PxUser; allowed: PexloraExtrasAllowed; off: boolean }) {
  const [dialog, setDialog] = useState<DialogKey | null>(null);
  const close = () => setDialog(null);
  const values = { userId: user.id, label: user.email };

  return (
    <>
      {allowed.limits && (
        <>
          <RowIcon label="Daily limits" icon={Gauge} onClick={() => setDialog("limits")} disabled={off} />
          <RowIcon label="Reset today's usage" icon={RotateCcw} onClick={() => setDialog("usage")} disabled={off || (user.usage.files === 0 && user.usage.ai === 0)} />
        </>
      )}
      {allowed.roles && <RowIcon label={user.owner ? "The owner's role is fixed" : "Change role"} icon={Crown} onClick={() => setDialog("role")} disabled={off || user.owner} color={user.role === "super_admin" ? "brand" : undefined} />}

      {!off && (
        <>
          <ActionDialog
            opened={dialog === "limits"}
            onClose={close}
            action={setPxLimitsAction}
            values={values}
            title="Daily limits"
            description={`Leave a box empty to use the default for ${user.email}'s plan. Today: ${user.usage.files} files and ${user.usage.ai} AI requests used.`}
            confirmLabel="Save Limits"
          >
            <SimpleGrid cols={2} spacing="sm">
              <NumberInput name="files" label="Files per day" placeholder={`Default ${user.limits.files}`} defaultValue={user.custom.files ?? ""} min={0} allowNegative={false} allowDecimal={false} />
              <NumberInput name="ai" label="AI requests per day" placeholder={`Default ${user.limits.ai}`} defaultValue={user.custom.ai ?? ""} min={0} allowNegative={false} allowDecimal={false} />
            </SimpleGrid>
          </ActionDialog>
          <ActionDialog
            opened={dialog === "usage"}
            onClose={close}
            action={resetPxUsageAction}
            values={values}
            title="Reset today's usage?"
            description={pexloraCopy.usageReset(user.email)}
            confirmLabel="Reset Usage"
          />
          <ActionDialog
            opened={dialog === "role"}
            onClose={close}
            action={changePxRoleAction}
            values={values}
            title="Change role"
            description={pexloraCopy.roleDescription}
            confirmLabel="Save Role"
          >
            <SegmentedField name="role" label="Role" data={PX_ROLE_OPTIONS} defaultValue={user.role} />
          </ActionDialog>
        </>
      )}
    </>
  );
}
