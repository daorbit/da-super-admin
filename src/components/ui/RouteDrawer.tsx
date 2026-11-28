"use client";

import { Drawer } from "@mantine/core";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

export function RouteDrawer({ closeHref, children }: { closeHref: string; children: ReactNode }) {
  const router = useRouter();
  const [opened, setOpened] = useState(true);

  return (
    <Drawer
      opened={opened}
      onClose={() => setOpened(false)}
      onExitTransitionEnd={() => router.push(closeHref, { scroll: false })}
      position="right"
      size={440}
      padding={0}
      withCloseButton={false}
    >
      {children}
    </Drawer>
  );
}
