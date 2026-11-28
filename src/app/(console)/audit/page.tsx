import { Box, Group, Stack } from "@mantine/core";
import { ChevronRight, ChevronsLeft, ScrollText } from "lucide-react";
import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import classes from "@/components/ui/ui.module.css";
import { routes } from "@/config/site";
import { AuditFilters } from "@/features/audit/components/AuditFilters";
import { AuditList } from "@/features/audit/components/AuditList";
import { VerifyChainButton } from "@/features/audit/components/VerifyChainButton";
import { olderPageHref, readAuditFilters } from "@/features/audit/filters";
import { listAuditEvents } from "@/server/audit/queries";
import { requirePermission } from "@/server/auth/current-admin";
import { cachedProducts } from "@/server/products/cached";

export const metadata: Metadata = { title: "Audit Log" };

export default async function AuditPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requirePermission("audit:read");
  const [params, products] = await Promise.all([searchParams, cachedProducts()]);
  const filters = readAuditFilters(params, products.map((product) => product.key));
  const { rows, nextBefore } = await listAuditEvents(filters);

  return (
    <Stack gap="lg">
      <PageHeader refreshable
        title="Audit log"
        description="Every action in this console, in order. Entries are chained, so any edit or deletion is detectable."
        actions={<VerifyChainButton />}
      />
      <Card>
        <Box className={classes.cardHeader} px="md" py="sm">
          <AuditFilters values={filters} products={products.map((product) => ({ key: product.key, name: product.name }))} />
        </Box>
        {rows.length ? <AuditList rows={rows} /> : <EmptyState icon={ScrollText} title="No matching events" description="Try different filters." />}
      </Card>
      <Group justify="space-between">
        {filters.before ? (
          <ButtonLink href={routes.audit} variant="subtle" color="gray" leftSection={<ChevronsLeft size={16} />}>
            Back to Newest
          </ButtonLink>
        ) : (
          <span />
        )}
        {nextBefore && (
          <ButtonLink href={olderPageHref(filters, nextBefore)} variant="default" rightSection={<ChevronRight size={16} />}>
            Older Events
          </ButtonLink>
        )}
      </Group>
    </Stack>
  );
}
