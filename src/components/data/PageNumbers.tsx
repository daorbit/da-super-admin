"use client";

import { Group, Pagination, Text } from "@mantine/core";
import Link from "next/link";
import { hrefWith } from "@/lib/search-params";

type PageNumbersProps = { path: string; params: Record<string, string | undefined>; page: number; pages: number; total?: number; label?: string };

export function PageNumbers({ path, params, page, pages, total, label = "results" }: PageNumbersProps) {
  const hrefFor = (target: number) => hrefWith(path, { ...params, page: target > 1 ? String(target) : undefined });

  return (
    <Group justify="space-between" gap="sm" wrap="wrap">
      <Text size="sm" c="dimmed">
        {total !== undefined ? `${total.toLocaleString("en-IN")} ${label} · ` : ""}Page {page} of {pages}
      </Text>
      {pages > 1 && (
        <Pagination
          total={pages}
          value={page}
          size="sm"
          radius="md"
          withEdges
          getItemProps={(target) => ({ component: Link, href: hrefFor(target) })}
          getControlProps={(control) => {
            const target = { first: 1, previous: Math.max(1, page - 1), next: Math.min(pages, page + 1), last: pages }[control];
            return { component: Link, href: hrefFor(target) };
          }}
        />
      )}
    </Group>
  );
}
