import "server-only";
import { HEADERS, type PlatformPermission } from "@da-orbit/platform-connector";
import { randomUUID } from "node:crypto";
import { signConnectorToken } from "@/server/connectors/signing";
import { breakerOpen, recordFailure, recordSuccess } from "@/server/connectors/breaker";
import { env } from "@/server/env";
import type { ProductView } from "@/server/products/products.service";

const API_PREFIX = "/api/platform/v1";
const DEFAULT_TIMEOUT_MS = 6000;

export type ConnectorFailure = "not_configured" | "unavailable" | "timeout" | "unauthorized" | "forbidden" | "not_found" | "rejected" | "error";

export type ConnectorMethod = "GET" | "POST" | "PUT" | "DELETE";

export type ConnectorResult<T> = { ok: true; data: T; latencyMs: number } | { ok: false; error: ConnectorFailure; status?: number; message: string };

export type ConnectorCall = {
  product: Pick<ProductView, "key" | "baseUrl">;
  admin: { id: string; email: string };
  scope: PlatformPermission;
  path: string;
  query?: Record<string, string | number | undefined | null>;
  method?: ConnectorMethod;
  body?: Record<string, unknown>;
  timeoutMs?: number;
};

const MESSAGES: Record<ConnectorFailure, string> = {
  not_configured: "This product's connector isn't configured yet.",
  unavailable: "This product isn't responding. Showing what we have.",
  timeout: "This product took too long to answer.",
  unauthorized: "This product rejected the console's credentials.",
  forbidden: "This product refused that request.",
  not_found: "Not found in this product.",
  rejected: "This product didn't accept that change.",
  error: "This product returned an error.",
};

function failure(error: ConnectorFailure, status?: number, message?: string): ConnectorResult<never> {
  return { ok: false, error, status, message: message || MESSAGES[error] };
}

function failureFor(status: number): ConnectorFailure {
  if (status === 401) return "unauthorized";
  if (status === 403) return "forbidden";
  if (status === 404) return "not_found";
  if (status === 400 || status === 409) return "rejected";
  if (status === 503) return "not_configured";
  return "error";
}

async function productMessage(response: Response): Promise<string | undefined> {
  if (response.status !== 400 && response.status !== 409) return undefined;
  const body = (await response.json().catch(() => null)) as { error?: unknown } | null;
  if (typeof body?.error !== "string") return undefined;
  const text = body.error.trim();
  return text ? `${text.charAt(0).toUpperCase()}${text.slice(1)}${text.endsWith(".") ? "" : "."}` : undefined;
}

function buildUrl(baseUrl: string, path: string, query: ConnectorCall["query"]) {
  const url = new URL(`${baseUrl}${API_PREFIX}${path}`);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, String(value));
  }
  return url;
}

export async function callConnector<T>(call: ConnectorCall): Promise<ConnectorResult<T>> {
  if (!call.product.baseUrl || !env.hasSigningKey) return failure("not_configured");
  if (breakerOpen(call.product.key)) return failure("unavailable");

  const started = Date.now();
  try {
    const token = await signConnectorToken({ product: call.product.key, admin: call.admin, scopes: [call.scope] });
    const headers: Record<string, string> = { authorization: `Bearer ${token}`, [HEADERS.requestId]: randomUUID(), accept: "application/json" };
    if (call.body) headers["content-type"] = "application/json";
    const response = await fetch(buildUrl(call.product.baseUrl, call.path, call.query), {
      method: call.method ?? "GET",
      headers,
      body: call.body ? JSON.stringify(call.body) : undefined,
      signal: AbortSignal.timeout(call.timeoutMs ?? DEFAULT_TIMEOUT_MS),
      cache: "no-store",
    });
    if (!response.ok) {
      if (response.status >= 500) recordFailure(call.product.key);
      return failure(failureFor(response.status), response.status, await productMessage(response));
    }
    const text = response.status === 204 ? "" : await response.text();
    const data = (text ? JSON.parse(text) : null) as T;
    recordSuccess(call.product.key);
    return { ok: true, data, latencyMs: Date.now() - started };
  } catch (error) {
    recordFailure(call.product.key);
    const timedOut = error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
    if (!timedOut) console.error(`connector ${call.product.key} ${call.path} failed`, error);
    return failure(timedOut ? "timeout" : "unavailable");
  }
}
