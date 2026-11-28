import "server-only";
import { cache } from "react";
import { listProducts, type ProductView } from "@/server/products/products.service";

export const cachedProducts = cache(listProducts);

export const cachedProduct = cache(async (key: string): Promise<ProductView | null> => (await cachedProducts()).find((product) => product.key === key) ?? null);
