import "server-only";
import type { PlatformPermission } from "@da-orbit/platform-connector";
import { callConnector, type ConnectorMethod, type ConnectorResult } from "@/server/connectors/client";
import { cachedProduct } from "@/server/products/cached";

export const QUANTALOG_KEY = "quantalog";
export const PEXLORA_KEY = "pexlora";

export type AdminRequest = {
  scope: PlatformPermission;
  path: string;
  method?: ConnectorMethod;
  body?: Record<string, unknown>;
  query?: Record<string, string | number | undefined>;
  timeoutMs?: number;
};

export async function productAdmin<T>(productKey: string, admin: { id: string; email: string }, request: AdminRequest): Promise<ConnectorResult<T>> {
  const product = await cachedProduct(productKey);
  if (!product) return { ok: false, error: "not_configured", message: "This product isn't registered. Run npm run db:seed." };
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
