"use client";

import { Textarea } from "@mantine/core";
import { ActionDialog } from "@/components/forms/ActionDialog";
import { SegmentedField } from "@/components/forms/SegmentedField";
import {
  changeUserAudienceAction,
  changeUserRoleAction,
  changeUserStatusAction,
  deleteUserAction,
  resetScreenLockAction,
  resetTwoFactorAction,
} from "@/features/customers/server/user-actions";

export type UserActionsAllowed = { live: boolean; suspend: boolean; signInResets: boolean; roles: boolean; remove: boolean; impersonate: boolean };

export type ActionUser = { id: string; email: string; role: string; status: string; audience?: string };

export type UserDialogKey = "twoFactor" | "screenLock" | "status" | "role" | "audience" | "delete";

export function userFlags(user: ActionUser) {
  return { isStaff: user.role === "admin" || user.role === "super_admin", suspended: user.status === "suspended" };
}

export function hasAnyAction(allowed: UserActionsAllowed) {
  return allowed.live && (allowed.suspend || allowed.signInResets || allowed.roles || allowed.remove || allowed.impersonate);
}

const ROLE_OPTIONS = [
  { value: "user", label: "User" },
  { value: "admin", label: "Admin" },
];

const AUDIENCE_OPTIONS = [
  { value: "external", label: "External" },
  { value: "internal", label: "Internal" },
];

type UserActionDialogsProps = {
  productKey: string;
  user: ActionUser;
  dialog: UserDialogKey | null;
  onClose: () => void;
  onDeleted?: () => void;
  deleteDescription?: string;
};

const DEFAULT_DELETE_DESCRIPTION = "The account and every workspace it owns are deleted, including their DA Forms and Invoicing data. This can't be undone.";

export function UserActionDialogs({ productKey, user, dialog, onClose, onDeleted, deleteDescription = DEFAULT_DELETE_DESCRIPTION }: UserActionDialogsProps) {
  const values = { productKey, userId: user.id, label: user.email };
  const { suspended } = userFlags(user);

  return (
    <>
      <ActionDialog
        opened={dialog === "twoFactor"}
        onClose={onClose}
        action={resetTwoFactorAction}
        values={values}
        title="Turn off two-step sign-in?"
        description={`${user.email} can sign in with just their password until they set it up again. They'll get an email about it.`}
        confirmLabel="Turn Off"
        danger
      />
      <ActionDialog
        opened={dialog === "screenLock"}
        onClose={onClose}
        action={resetScreenLockAction}
        values={values}
        title="Reset screen lock and PIN?"
        description={`This clears ${user.email}'s PIN and unlocks their screen now. They'll get an email about it.`}
        confirmLabel="Reset"
      />
      <ActionDialog
        opened={dialog === "status"}
        onClose={onClose}
        action={changeUserStatusAction}
        values={{ ...values, status: suspended ? "active" : "suspended" }}
        title={suspended ? "Reactivate this account?" : "Suspend this account?"}
        description={
          suspended
            ? `${user.email} can sign in again straight away.`
            : `${user.email} is signed out of every device now and can't sign in until you reactivate the account. Their data is kept.`
        }
        confirmLabel={suspended ? "Reactivate" : "Suspend"}
        danger={!suspended}
      >
        {!suspended && <Textarea name="reason" label="Reason" description="Shown on their profile here. Not sent to them." maxLength={300} autosize minRows={2} />}
      </ActionDialog>
      <ActionDialog
        opened={dialog === "role"}
        onClose={onClose}
        action={changeUserRoleAction}
        values={values}
        title="Change role"
        description="Admins can open Quantalog's own admin area. Super admin can only be granted inside Quantalog."
        confirmLabel="Save Role"
      >
        <SegmentedField name="role" label="Role" data={ROLE_OPTIONS} defaultValue={user.role === "admin" ? "admin" : "user"} />
      </ActionDialog>
      <ActionDialog
        opened={dialog === "audience"}
        onClose={onClose}
        action={changeUserAudienceAction}
        values={values}
        title="Internal or external"
        description="Internal accounts belong to your own team. External accounts are customers."
        confirmLabel="Save"
      >
        <SegmentedField name="audience" label="Account type" data={AUDIENCE_OPTIONS} defaultValue={user.audience === "external" ? "internal" : "external"} />
      </ActionDialog>
      <ActionDialog
        opened={dialog === "delete"}
        onClose={onClose}
        action={deleteUserAction}
        values={values}
        title="Delete this account?"
        description={deleteDescription}
        confirmLabel="Delete Account"
        confirmText={user.email}
        danger
        onSuccess={onDeleted}
      />
    </>
  );
}
