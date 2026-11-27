"use client";

import { Avatar, Menu, Text, UnstyledButton } from "@mantine/core";
import { LogOut, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useTransition } from "react";
import type { ShellAdmin } from "@/components/layout/shell-types";
import { routes } from "@/config/site";
import { signOut } from "@/features/auth/server/login-actions";
import { initialsOf } from "@/lib/initials";

export function AccountMenu({ admin }: { admin: ShellAdmin }) {
  const [pending, startTransition] = useTransition();

  return (
    <Menu width={260}>
      <Menu.Target>
        <UnstyledButton aria-label="Account">
          <Avatar size={32} radius="xl" color="brand" variant="light">
            {initialsOf(admin.name)}
          </Avatar>
        </UnstyledButton>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Label>
          <Text size="sm" fw={500} c="var(--mantine-color-text)" truncate>
            {admin.name}
          </Text>
          <Text size="xs" c="dimmed" truncate>
            {admin.email}
          </Text>
          {admin.roles.length > 0 && (
            <Text size="xs" c="dimmed" mt={4}>
              {admin.roles.join(", ")}
            </Text>
          )}
        </Menu.Label>
        <Menu.Divider />
        <Menu.Item component={Link} href={routes.settings} leftSection={<ShieldCheck size={15} />}>
          Security
        </Menu.Item>
        <Menu.Item color="red" disabled={pending} leftSection={<LogOut size={15} />} onClick={() => startTransition(() => signOut())}>
          Sign Out
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}
