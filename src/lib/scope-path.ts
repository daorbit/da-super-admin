import { ALL_PRODUCTS } from "@/config/scope";
import { routes } from "@/config/site";

export function scopedPath(pathname: string, key: string): string {
  if (pathname.startsWith(`${routes.products}/`)) return key === ALL_PRODUCTS ? routes.products : routes.product(key);
  if (pathname.startsWith(`${routes.users}/`)) return routes.users;
  return pathname;
}
