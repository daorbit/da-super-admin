import "server-only";
import type { ConnectorResult } from "@/server/connectors/client";
import { productAdmin, QUANTALOG_KEY, type AdminRequest } from "@/server/connectors/product-admin";

export { QUANTALOG_KEY };

export function quantalogAdmin<T>(admin: { id: string; email: string }, request: AdminRequest): Promise<ConnectorResult<T>> {
  return productAdmin<T>(QUANTALOG_KEY, admin, request);
}
