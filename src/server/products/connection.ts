import "server-only";
import { PRODUCT_CAPABILITIES, type ProductCapability } from "@/config/products";
import { fetchCapabilities, fetchHealth } from "@/server/connectors/products-api";
import { recordConnection, type ProductView } from "@/server/products/products.service";

export type ConnectionReport = { ok: boolean; message: string };

function knownCapabilities(values: string[]): ProductCapability[] {
  return values.filter((value): value is ProductCapability => (PRODUCT_CAPABILITIES as readonly string[]).includes(value));
}

export async function checkConnection(product: ProductView, admin: { id: string; email: string }): Promise<ConnectionReport> {
  const capabilities = await fetchCapabilities(product, admin);
  if (!capabilities.ok) {
    await recordConnection(product.key, { health: { ok: false, latencyMs: null, error: capabilities.message } });
    return { ok: false, message: capabilities.message };
  }

  const health = await fetchHealth(product, admin);
  const healthy = health.ok && health.data.ok;
  const failed = health.ok ? health.data.checks.find((check) => !check.ok) : null;
  const error = health.ok ? (failed ? `${failed.name}: ${failed.detail ?? "failing"}` : "") : health.message;

  await recordConnection(product.key, {
    connectorVersion: capabilities.data.connectorVersion,
    capabilities: knownCapabilities(capabilities.data.capabilities),
    health: { ok: healthy, latencyMs: health.ok ? health.latencyMs : null, error },
  });
  return healthy
    ? { ok: true, message: `Connected to ${product.name} (${capabilities.data.connectorVersion}).` }
    : { ok: false, message: `Connected, but ${product.name} reports a problem: ${error}` };
}
