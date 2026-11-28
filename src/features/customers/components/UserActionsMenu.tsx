"use client";

import { Button, Menu } from "@mantine/core";
import { Ban, ChevronDown, CircleCheck, KeyRound, LockOpen, Settings2, Tag, Trash2, UserCog } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { routes } from "@/config/site";
import {
  hasAnyAction,
  userFlags,
  UserActionDialogs,
  type ActionUser,
  type UserActionsAllowed,
  type UserDialogKey,
} from "@/features/customers/components/UserActionDialogs";

type UserActionsMenuProps = { productKey: string; user: ActionUser; allowed: UserActionsAllowed; fullWidth?: boolean };

export function UserActionsMenu({ productKey, user, allowed, fullWidth = false }: UserActionsMenuProps) {
  const router = useRouter();
  const [dialog, setDialog] = useState<UserDialogKey | null>(null);
  const { isStaff, suspended } = userFlags(user);

  if (!hasAnyAction(allowed)) return null;

  return (
    <>
      <Menu position="bottom-end" width={240}>
        <Menu.Target>
          <Button variant="default" leftSection={<Settings2 size={15} />} rightSection={<ChevronDown size={14} />} fullWidth={fullWidth}>
            Manage
          </Button>
        </Menu.Target>
        <Menu.Dropdown>
          {(allowed.signInResets || allowed.suspend) && <Menu.Label>Sign-in</Menu.Label>}
          {allowed.signInResets && (
            <>
              <Menu.Item leftSection={<KeyRound size={15} />} onClick={() => setDialog("twoFactor")}>
                Turn off two-step sign-in
              </Menu.Item>
              <Menu.Item leftSection={<LockOpen size={15} />} onClick={() => setDialog("screenLock")}>
                Reset screen lock and PIN
              </Menu.Item>
            </>
          )}
          {allowed.suspend && (
            <>
              <Menu.Item
                color={suspended ? undefined : "red"}
                leftSection={suspended ? <CircleCheck size={15} /> : <Ban size={15} />}
                onClick={() => setDialog("status")}
                disabled={isStaff && !suspended}
              >
                {suspended ? "Reactivate account" : "Suspend account"}
              </Menu.Item>
            </>
          )}
          {allowed.roles && (
            <>
              <Menu.Label>Access</Menu.Label>
              <Menu.Item leftSection={<UserCog size={15} />} onClick={() => setDialog("role")} disabled={user.role === "super_admin"}>
                Change role
              </Menu.Item>
              <Menu.Item leftSection={<Tag size={15} />} onClick={() => setDialog("audience")}>
                Internal or external
              </Menu.Item>
            </>
          )}
          {allowed.remove && (
            <>
              <Menu.Divider />
              <Menu.Item color="red" leftSection={<Trash2 size={15} />} onClick={() => setDialog("delete")} disabled={isStaff}>
                Delete account
              </Menu.Item>
            </>
          )}
        </Menu.Dropdown>
      </Menu>
      <UserActionDialogs productKey={productKey} user={user} dialog={dialog} onClose={() => setDialog(null)} onDeleted={() => router.push(routes.users)} />
    </>
  );
}
