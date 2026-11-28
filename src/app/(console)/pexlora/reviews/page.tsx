import { Stack } from "@mantine/core";
import { MessageSquareText } from "lucide-react";
import type { Metadata } from "next";
import { PageNumbers } from "@/components/data/PageNumbers";
import { ConnectorNotice } from "@/components/feedback/ConnectorNotice";
import { PageTabs } from "@/components/navigation/PageTabs";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { routes } from "@/config/site";
import { ReviewsBoard } from "@/features/pexlora/components/ReviewsBoard";
import { loadPxReviews } from "@/features/pexlora/server/queries";
import { PX_REVIEW_FILTERS, type PxReviewFilter } from "@/features/pexlora/types";
import { hrefWith, param, type SearchParams } from "@/lib/search-params";
import { requirePermission } from "@/server/auth/current-admin";
import { PEXLORA_KEY } from "@/server/connectors/product-admin";
import { can } from "@/server/rbac/access";

export const metadata: Metadata = { title: "Reviews" };

const FILTER_LABELS: Record<PxReviewFilter, string> = { all: "All", pending: "Waiting", published: "Published", hidden: "Hidden" };
const DEFAULT_FILTER: PxReviewFilter = "all";

export default async function PexloraReviewsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const admin = await requirePermission("users:read", PEXLORA_KEY);
  const params = await searchParams;
  const filter = PX_REVIEW_FILTERS.find((entry) => entry === param(params, "filter")) ?? DEFAULT_FILTER;
  const page = Math.max(1, Number(param(params, "page")) || 1);
  const result = await loadPxReviews(admin, { filter, page });
  const path = routes.pexlora.reviews;

  return (
    <Stack gap="lg">
      <PageHeader refreshable title="Reviews" description="Ratings and comments left on Pexlora's tools. Only comments people agreed to share can be published." />
      {!result.ok ? (
        <Card>
          <ConnectorNotice productName="Pexlora" productKey={PEXLORA_KEY} message={result.message} />
        </Card>
      ) : (
        <>
          <PageTabs
            label="Review filters"
            active={filter}
            tabs={PX_REVIEW_FILTERS.map((entry) => ({
              key: entry,
              label: FILTER_LABELS[entry],
              href: entry === DEFAULT_FILTER ? path : hrefWith(path, { filter: entry }),
              count: result.data.counts[entry],
            }))}
          />
          <Card>
            {result.data.reviews.length === 0 ? (
              <EmptyState icon={MessageSquareText} title={filter === "pending" ? "Nothing waiting" : "No reviews here"} />
            ) : (
              <ReviewsBoard reviews={result.data.reviews} canModerate={can(admin.access, "reviews:moderate", PEXLORA_KEY)} />
            )}
          </Card>
          <PageNumbers path={path} params={{ filter: filter === DEFAULT_FILTER ? undefined : filter }} page={result.data.page} pages={result.data.pageCount} total={result.data.total} label="reviews" />
        </>
      )}
    </Stack>
  );
}
