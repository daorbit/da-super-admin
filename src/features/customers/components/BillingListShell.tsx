import { Group, Stack } from "@mantine/core";
import { Inbox } from "lucide-react";
import type { ReactNode } from "react";
import { CursorPager } from "@/components/data/CursorPager";
import { SegmentLinks } from "@/components/data/SegmentLinks";
import { ConnectorNotice } from "@/components/feedback/ConnectorNotice";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { ALL_STATUSES, productSegments, statusSegments } from "@/features/customers/segments";
import { hrefWith } from "@/lib/search-params";
import type { ConnectorResult } from "@/server/connectors/client";

type BillingListShellProps<T> = {
  title: string;
  description: string;
  path: string;
  products: { key: string; name: string }[];
  product: { key: string; name: string } | null;
  statuses: Record<string, string>;
  status?: string;
  cursor?: string;
  result: ConnectorResult<{ items: T[]; nextCursor: string | null }> | null;
  emptyTitle: string;
  children: (items: T[]) => ReactNode;
};

export function BillingListShell<T>({ title, description, path, products, product, statuses, status, cursor, result, emptyTitle, children }: BillingListShellProps<T>) {
  const keep = { product: product?.key, status };
  return (
    <Stack gap="lg">
      <PageHeader title={title} description={description} />
      <Group gap="sm">
        {products.length > 1 && product && <SegmentLinks label="Product" active={product.key} segments={productSegments(path, products, { status })} />}
        <SegmentLinks label="Status" active={status ?? ALL_STATUSES} segments={statusSegments(path, statuses, { product: product?.key })} />
      </Group>
      <Card>
        {!product || !result ? (
          <EmptyState icon={Inbox} title="No products to show" description="You don't have access to any product with billing." />
        ) : !result.ok ? (
          <ConnectorNotice productName={product.name} productKey={product.key} message={result.message} />
        ) : result.data.items.length ? (
          children(result.data.items)
        ) : (
          <EmptyState icon={Inbox} title={emptyTitle} />
        )}
      </Card>
      {result?.ok && (
        <CursorPager
          onFirstPage={!cursor}
          firstHref={hrefWith(path, keep)}
          nextHref={result.data.nextCursor ? hrefWith(path, { ...keep, cursor: result.data.nextCursor }) : null}
        />
      )}
    </Stack>
  );
}
