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

export function IconLink({ href, label, scroll, children, ...props }: ActionIconProps & { href: string; label: string; scroll?: boolean; children: ReactNode }) {
  return (
    <ActionIcon component={Link} href={href} scroll={scroll} aria-label={label} {...props}>
      {children}
    </ActionIcon>
  );
}

export function TextLink({ href, scroll, children, ...props }: AnchorProps & { href: string; scroll?: boolean; children: ReactNode }) {
  return (
    <Anchor component={Link} href={href} scroll={scroll} underline="hover" {...props}>
      {children}
    </Anchor>
  );
}
