import "server-only";
import type { CatalogProduct } from "@/config/catalog";
import { catalogOverview } from "@/server/catalog/catalog.service";

export async function loadCatalog(productKey: CatalogProduct) {
  try {
    return { ok: true as const, data: await catalogOverview(productKey) };
  } catch (error) {
    console.error("catalog load failed", error);
    return { ok: false as const, message: "Couldn't load plans. Try again in a moment." };
  }
}
