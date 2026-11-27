import { isPlatformPermission, type PlatformPermission } from "@da-orbit/platform-connector";
import { z } from "zod";

export const roleSchema = z.object({
  name: z.string().trim().min(2, "Enter a name.").max(60),
  description: z.string().trim().max(240).default(""),
});

export function readPermissions(formData: FormData): PlatformPermission[] {
  return [...new Set(formData.getAll("permissions").map(String).filter(isPlatformPermission))];
}

export function roleKeyFrom(name: string) {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 40);
  return `custom_${slug || "role"}`;
}
