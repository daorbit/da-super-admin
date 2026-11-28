import { Group, Stack } from "@mantine/core";
import { Inbox } from "lucide-react";
import type { ReactNode } from "react";
import { CursorPager } from "@/components/data/CursorPager";
import { ScopeButton } from "@/components/data/ScopeButton";
import { SegmentLinks } from "@/components/data/SegmentLinks";
import { ConnectorNotice } from "@/components/feedback/ConnectorNotice";
import { OutOfScopeNotice } from "@/components/feedback/OutOfScopeNotice";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { ProductMark } from "@/components/ui/ProductMark";
import { ALL_STATUSES, statusSegments } from "@/features/customers/segments";
import type { BillingSection } from "@/features/customers/server/billing-sections";
import { hrefWith } from "@/lib/search-params";
import type { ProductView } from "@/server/products/products.service";

type BillingListShellProps<T> = {
  title: string;
  description: string;
  what: string;
  path: string;
  scope: ProductView | null;
  sections: BillingSection<T>[];
  paged: boolean;
  statuses: Record<string, string>;
  status?: string;
  cursor?: string;
  emptyTitle: string;
  children: (items: T[], productKey: string) => ReactNode;
};

function SectionBody<T>({ section, emptyTitle, children }: { section: BillingSection<T>; emptyTitle: string; children: BillingListShellProps<T>["children"] }) {
  const { product, result } = section;
  if (!result.ok) return <ConnectorNotice productName={product.name} productKey={product.key} message={result.message} />;
  if (!result.data.items.length) return <EmptyState icon={Inbox} title={emptyTitle} />;
  return children(result.data.items, product.key);
}

export function BillingListShell<T>({ title, description, what, path, scope, sections, paged, statuses, status, cursor, emptyTitle, children }: BillingListShellProps<T>) {
  const single = paged ? sections[0] : undefined;

  return (
    <Stack gap="lg">
      <PageHeader refreshable title={title} description={description} />
      <Group gap="sm">
        <SegmentLinks label="Status" active={status ?? ALL_STATUSES} segments={statusSegments(path, statuses, {})} />
      </Group>

      {sections.length === 0 ? (
        scope ? (
          <OutOfScopeNotice product={scope} what={what} />
        ) : (
          <Card>
            <EmptyState icon={Inbox} title="No products to show" description="You don't have access to any product with billing." />
          </Card>
        )
      ) : (
        sections.map((section) => (
          <Card key={section.product.key}>
            {!paged && (
              <CardHeader
                title={
                  <Group gap="xs" wrap="nowrap">
                    <ProductMark productKey={section.product.key} name={section.product.name} />
                    {section.product.name}
                  </Group>
                }
                actions={
                  section.result.ok &&
                  section.result.data.nextCursor && (
                    <ScopeButton scopeKey={section.product.key} variant="subtle" color="gray" size="compact-xs">
                      See All
                    </ScopeButton>
                  )
                }
              />
            )}
            <SectionBody section={section} emptyTitle={emptyTitle}>
              {children}
            </SectionBody>
          </Card>
        ))
      )}

      {single?.result.ok && (
        <CursorPager
          onFirstPage={!cursor}
          firstHref={hrefWith(path, { status })}
          nextHref={single.result.data.nextCursor ? hrefWith(path, { status, cursor: single.result.data.nextCursor }) : null}
        />
      )}
    </Stack>
  );
}
