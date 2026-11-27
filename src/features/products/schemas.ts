import { z } from "zod";
import { PRODUCT_STATUSES } from "@/config/products";

const isProduction = process.env.NODE_ENV === "production";

export const productSettingsSchema = z.object({
  description: z.string().trim().max(300).default(""),
  baseUrl: z
    .string()
    .trim()
    .max(200)
    .refine((value) => value === "" || /^https?:\/\/[^\s/]+(\/[^\s]*)?$/.test(value), "Enter a full URL, like https://api.example.com.")
    .refine((value) => value === "" || !isProduction || value.startsWith("https://"), "Use an https URL.")
    .transform((value) => value.replace(/\/$/, "")),
  healthPath: z
    .string()
    .trim()
    .max(120)
    .regex(/^(\/[\w\-./]*)?$/, "Start the path with /."),
});

export const productStatusSchema = z.object({ status: z.enum(PRODUCT_STATUSES) });
