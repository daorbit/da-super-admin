import { z } from "zod";
import { emailField, objectIdField } from "@/lib/validation";
import { ALL, normaliseScope, type ProductScope } from "@/server/rbac/access";

export const SCOPE_REQUIRED = "Choose at least one product, or all products.";

export function readScope(formData: FormData, knownProducts: string[]): ProductScope | null {
  if (formData.get("scope") === ALL) return ALL;
  const chosen = formData
    .getAll("products")
    .map(String)
    .filter((key) => knownProducts.includes(key));
  return chosen.length ? normaliseScope(chosen) : null;
}

export const inviteSchema = z.object({
  email: emailField,
  roleId: objectIdField,
});

export const grantSchema = z.object({
  adminId: objectIdField,
  roleId: objectIdField,
});

export const statusSchema = z.object({
  adminId: objectIdField,
  status: z.enum(["active", "disabled"]),
});
