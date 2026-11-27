import "server-only";
import type { Page } from "@da-orbit/platform-connector";
import type { ConnectorResult } from "@/server/connectors/client";
import type { ProductView } from "@/server/products/products.service";

export const PREVIEW_ROWS = 8;

export type BillingSection<T> = { product: ProductView; result: ConnectorResult<Page<T>> };

type PageQuery = { cursor?: string; limit?: number };

export async function loadBillingSections<T>(
  products: ProductView[],
  cursor: string | undefined,
  load: (product: ProductView, page: PageQuery) => Promise<ConnectorResult<Page<T>>>,
): Promise<{ sections: BillingSection<T>[]; paged: boolean }> {
  const paged = products.length === 1;
  const sections = await Promise.all(
    products.map(async (product) => ({ product, result: await load(product, paged ? { cursor } : { limit: PREVIEW_ROWS }) })),
  );
  return { sections, paged };
}
