"use client";

import { ActionIcon, Group, Tooltip } from "@mantine/core";
import { Ban, Building2, CircleCheck, CreditCard, Eye, LockOpen, Mail, ShieldOff, Trash2, UserCog, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ImpersonateButton } from "@/features/customers/components/ImpersonateButton";
import {
  UserActionDialogs,
  userFlags,
  type ActionUser,
  type UserActionsAllowed,
  type UserDialogKey,
} from "@/features/customers/components/UserActionDialogs";

export type UserRowLinks = { view: string; billing: string; email?: string };

export type RowUser = ActionUser & { totpEnabled?: boolean; screenLockEnabled?: boolean };

type UserRowActionsProps = { productKey: string; user: RowUser; allowed: UserActionsAllowed; links: UserRowLinks };

function LinkIcon({ href, label, icon: Icon }: { href: string; label: string; icon: LucideIcon }) {
  return (
    <Tooltip label={label}>
      <ActionIcon component={Link} href={href} variant="default" size="md" aria-label={label}>
        <Icon size={15} />
      </ActionIcon>
    </Tooltip>
  );
}

type DialogIconProps = { label: string; icon: LucideIcon; onClick: () => void; disabled?: boolean; color?: string };

function DialogIcon({ label, icon: Icon, onClick, disabled = false, color }: DialogIconProps) {
  return (
    <Tooltip label={label}>
      <ActionIcon
        variant={color ? "light" : "default"}
        color={color}
        size="md"
        aria-label={label}
        onClick={onClick}
        disabled={disabled}
      >
        <Icon size={15} />
      </ActionIcon>
    </Tooltip>
  );
}

export function UserRowActions({ productKey, user, allowed, links }: UserRowActionsProps) {
  const [dialog, setDialog] = useState<UserDialogKey | null>(null);
  const { isStaff, suspended } = userFlags(user);
  const internal = user.audience === "internal";
  const off = !allowed.live;

  return (
    <>
      <Group gap={6} justify="flex-end" wrap="nowrap">
        {allowed.impersonate && <ImpersonateButton productKey={productKey} user={user} disabled={off} />}
        <LinkIcon href={links.view} label="Quick view" icon={Eye} />
        <LinkIcon href={links.billing} label="Billing and payments" icon={CreditCard} />
        {links.email && <LinkIcon href={links.email} label="Send an email" icon={Mail} />}
        {allowed.roles && user.audience && (
          <DialogIcon
            label={internal ? "Mark as external" : "Mark as internal"}
            icon={Building2}
            onClick={() => setDialog("audience")}
            disabled={off}
            color={internal ? "brand" : undefined}
          />
        )}
        {allowed.roles && <DialogIcon label="Change role" icon={UserCog} onClick={() => setDialog("role")} disabled={off || user.role === "super_admin"} />}
        {allowed.security && (
          <>
            <DialogIcon
              label={user.totpEnabled === false ? "Two-step sign-in is off" : "Turn off two-step sign-in"}
              icon={ShieldOff}
              onClick={() => setDialog("twoFactor")}
              disabled={off || user.totpEnabled === false}
            />
            <DialogIcon
              label={user.screenLockEnabled === false ? "No screen lock set" : "Reset screen lock and PIN"}
              icon={LockOpen}
              onClick={() => setDialog("screenLock")}
              disabled={off || user.screenLockEnabled === false}
            />
            <DialogIcon
              label={suspended ? "Reactivate account" : "Suspend account"}
              icon={suspended ? CircleCheck : Ban}
              onClick={() => setDialog("status")}
              disabled={off || (isStaff && !suspended)}
              color={suspended ? "teal" : "orange"}
            />
          </>
        )}
        {allowed.remove && <DialogIcon label="Delete account" icon={Trash2} onClick={() => setDialog("delete")} disabled={off || isStaff} color="red" />}
      </Group>
      {!off && <UserActionDialogs productKey={productKey} user={user} dialog={dialog} onClose={() => setDialog(null)} />}
    </>
  );
}
