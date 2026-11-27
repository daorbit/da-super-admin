"use client";

import { ActionIcon, Anchor, Button, type ActionIconProps, type AnchorProps, type ButtonProps } from "@mantine/core";
import Link from "next/link";
import type { ReactNode } from "react";

export function ButtonLink({ href, children, ...props }: ButtonProps & { href: string; children: ReactNode }) {
  return (
    <Button component={Link} href={href} {...props}>
      {children}
    </Button>
  );
}

export function IconLink({ href, label, children, ...props }: ActionIconProps & { href: string; label: string; children: ReactNode }) {
  return (
    <ActionIcon component={Link} href={href} aria-label={label} {...props}>
      {children}
    </ActionIcon>
  );
}

export function TextLink({ href, children, ...props }: AnchorProps & { href: string; children: ReactNode }) {
  return (
    <Anchor component={Link} href={href} underline="hover" {...props}>
      {children}
    </Anchor>
  );
}
