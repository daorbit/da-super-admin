"use client";

import { Box, Text, UnstyledButton } from "@mantine/core";
import { ChevronRight, Link2 } from "lucide-react";
import Link from "next/link";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProductMark } from "@/components/ui/ProductMark";
import classes from "@/components/ui/ui.module.css";
import { routes } from "@/config/site";
import { formatRelative } from "@/lib/format";

export type LinkedAccountView = { productKey: string; externalId: string; planName: string; lastActiveAt: string | null };

export function LinkedAccountsCard({ accounts, productNames }: { accounts: LinkedAccountView[]; productNames: Record<string, string> }) {
  return (
    <Card>
      <CardHeader title="Other products" description="Accounts with the same verified email." />
      {accounts.length ? (
        <Box className={classes.divided}>
          {accounts.map((account) => (
            <UnstyledButton
              key={`${account.productKey}:${account.externalId}`}
              component={Link}
              href={routes.user(account.productKey, account.externalId)}
              className={classes.rowLink}
            >
              <ProductMark productKey={account.productKey} name={productNames[account.productKey] ?? account.productKey} size={30} />
              <Box flex={1}>
                <Text size="sm" fw={500}>
                  {productNames[account.productKey] ?? account.productKey}
                </Text>
                <Text size="xs" c="dimmed">
                  {account.planName || "Free"} · active {formatRelative(account.lastActiveAt)}
                </Text>
              </Box>
              <ChevronRight size={16} />
            </UnstyledButton>
          ))}
        </Box>
      ) : (
        <EmptyState icon={Link2} title="No other accounts found" description="Accounts appear here once they've been seen in another product." />
      )}
    </Card>
  );
}
