import type { CatalogProduct } from "@/config/catalog";
import { routes } from "@/config/site";

const catalogRoutes: Record<CatalogProduct, string> = {
  pexlora: routes.pexlora.plans,
};

export function catalogRoute(productKey: CatalogProduct) {
  return catalogRoutes[productKey];
}
