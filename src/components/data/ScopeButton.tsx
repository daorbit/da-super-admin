"use client";

import { Button, type ButtonProps } from "@mantine/core";
import type { ReactNode } from "react";
import { useSelectScope } from "@/hooks/useSelectScope";

type ScopeButtonProps = ButtonProps & { scopeKey: string; href?: string; children: ReactNode };

export function ScopeButton({ scopeKey, href, children, ...props }: ScopeButtonProps) {
  const { select, pending } = useSelectScope();
  return (
    <Button loading={pending} onClick={() => select(scopeKey, href)} {...props}>
      {children}
    </Button>
  );
}
