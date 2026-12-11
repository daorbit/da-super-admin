"use client";

import { SegmentedControl } from "@mantine/core";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

export type Segment = { key: string; label: string; href: string };

type SegmentLinksProps = { segments: Segment[]; active: string; label: string; keepScroll?: boolean };

export function SegmentLinks({ segments, active, label, keepScroll = false }: SegmentLinksProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <SegmentedControl
      aria-label={label}
      value={active}
      disabled={pending}
      data={segments.map((segment) => ({ value: segment.key, label: segment.label }))}
      onChange={(value) => {
        const target = segments.find((segment) => segment.key === value);
        if (target) startTransition(() => router.push(target.href, { scroll: !keepScroll }));
      }}
    />
  );
}
