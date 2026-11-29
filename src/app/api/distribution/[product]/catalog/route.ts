import { CATALOG_CACHE_SECONDS, CATALOG_TOKEN_DAYS, isCatalogProduct } from "@/config/catalog";
import { latestPayload } from "@/server/catalog/release.service";
import { signCatalogToken } from "@/server/connectors/signing";
import { env } from "@/server/env";

const NO_STORE = { "Cache-Control": "no-store" };

export async function GET(request: Request, { params }: { params: Promise<{ product: string }> }) {
  const { product } = await params;
  if (!isCatalogProduct(product)) return Response.json({ error: "unknown_product" }, { status: 404, headers: NO_STORE });
  if (!env.hasSigningKey) return Response.json({ error: "not_configured" }, { status: 503, headers: NO_STORE });

  const payload = await latestPayload(product);
  if (!payload) return Response.json({ error: "not_published" }, { status: 404, headers: NO_STORE });

  const etag = `"${payload.checksum}"`;
  const headers = { ETag: etag, "Cache-Control": `public, max-age=${CATALOG_CACHE_SECONDS}, stale-while-revalidate=600` };
  if (request.headers.get("if-none-match") === etag) return new Response(null, { status: 304, headers });

  const token = await signCatalogToken(product, payload, CATALOG_TOKEN_DAYS);
  return Response.json({ version: payload.version, checksum: payload.checksum, token }, { headers });
}
