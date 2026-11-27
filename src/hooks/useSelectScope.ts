"use client";

import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { selectScope } from "@/features/scope/server/actions";
import { notify } from "@/lib/notify";
import { scopedPath } from "@/lib/scope-path";

export function useSelectScope() {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  const select = (key: string, href?: string) =>
    startTransition(async () => {
      const result = await selectScope(key);
      if (result.status === "error") {
        notify.error(result.message);
        return;
      }
      const target = href ?? scopedPath(pathname, key);
      if (target === pathname) router.replace(pathname);
      else router.push(target);
    });

  return { select, pending };
}
