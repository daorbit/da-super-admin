import "server-only";
import type { PlatformPermission } from "@da-orbit/platform-connector";
import { cache } from "react";
import { callConnector, type ConnectorMethod, type ConnectorResult } from "@/server/connectors/client";
import { getProduct } from "@/server/products/products.service";

export const QUANTALOG_KEY = "quantalog";

const quantalog = cache(() => getProduct(QUANTALOG_KEY));

type AdminRequest = {
  scope: PlatformPermission;
  path: string;
  method?: ConnectorMethod;
  body?: Record<string, unknown>;
  query?: Record<string, string | number | undefined>;
  timeoutMs?: number;
};

export async function quantalogAdmin<T>(admin: { id: string; email: string }, request: AdminRequest): Promise<ConnectorResult<T>> {
  const product = await quantalog();
  if (!product) return { ok: false, error: "not_configured", message: "Quantalog isn't registered. Run npm run db:seed." };
  return callConnector<T>({
    product,
    admin,
    scope: request.scope,
    method: request.method,
    path: `/admin${request.path}`,
    body: request.body,
    query: request.query,
    timeoutMs: request.timeoutMs ?? 15_000,
  });
}
