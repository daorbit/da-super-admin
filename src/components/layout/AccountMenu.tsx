"use client";

import { Avatar, Box, Menu, Text, UnstyledButton, useMantineColorScheme, type MantineColorScheme } from "@mantine/core";
import { Check, EllipsisVertical, LogOut, Monitor, Moon, ShieldCheck, Sun, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useTransition } from "react";
import classes from "@/components/layout/shell.module.css";
import type { ShellAdmin } from "@/components/layout/shell-types";
import { routes } from "@/config/site";
import { signOut } from "@/features/auth/server/login-actions";
import { initialsOf } from "@/lib/initials";

const THEMES: { value: MantineColorScheme; label: string; icon: LucideIcon }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "auto", label: "Match system", icon: Monitor },
];

export function AccountMenu({ admin }: { admin: ShellAdmin }) {
  const [pending, startTransition] = useTransition();
  const { colorScheme, setColorScheme } = useMantineColorScheme();

  return (
    <Menu width="target" position="top-start" offset={6} closeOnItemClick={false}>
      <Menu.Target>
        <UnstyledButton className={classes.account} aria-label="Account menu">
          <Avatar size={32} radius="xl" color="brand" variant="light">
            {initialsOf(admin.name)}
          </Avatar>
          <Box flex={1} miw={0}>
            <Text size="sm" fw={600} lh={1.3} truncate>
              {admin.name}
            </Text>
            <Text size="xs" c="dimmed" lh={1.3} truncate>
              {admin.email}
            </Text>
          </Box>
          <EllipsisVertical size={16} className={classes.dimIcon} />
        </UnstyledButton>
      </Menu.Target>
      <Menu.Dropdown>
        {admin.roles.length > 0 && (
          <>
            <Menu.Label>{admin.roles.join(", ")}</Menu.Label>
            <Menu.Divider />
          </>
        )}
        <Menu.Label>Theme</Menu.Label>
        {THEMES.map(({ value, label, icon: Icon }) => (
          <Menu.Item key={value} leftSection={<Icon size={15} />} rightSection={colorScheme === value && <Check size={14} />} onClick={() => setColorScheme(value)}>
            {label}
          </Menu.Item>
        ))}
        <Menu.Divider />
        <Menu.Item component={Link} href={routes.settings} leftSection={<ShieldCheck size={15} />} closeMenuOnClick>
          Security
        </Menu.Item>
        <Menu.Item color="red" disabled={pending} leftSection={<LogOut size={15} />} onClick={() => startTransition(() => signOut())}>
          Sign Out
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}
