import type { ProductStatus } from "@/config/products";

export type ShellProduct = { key: string; name: string; status: ProductStatus };

export type ShellAdmin = { name: string; email: string; roles: string[] };
