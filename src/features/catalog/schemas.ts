import { z } from "zod";
import { CATALOG_PRODUCTS, PRICE_MAX_MINOR } from "@/config/catalog";
import { offerDayToDate } from "@/features/catalog/dates";

const productKey = z.enum(CATALOG_PRODUCTS);
const key = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9-]{2,40}$/, "Use 2 to 40 lowercase letters, numbers or dashes.");
const optionalDate = z.preprocess(offerDayToDate, z.coerce.date().nullable());
const requiredDate = z.preprocess(offerDayToDate, z.coerce.date({ error: "Choose an end date." }));

const plainNumber = (value: unknown) => (typeof value === "string" ? value.replace(/[^\d.]/g, "") : value);

export const planPriceSchema = z.object({
  productKey,
  planKey: key,
  priceINR: z.preprocess(
    plainNumber,
    z.coerce
      .number({ error: "Enter a price, like 499." })
      .min(1, "Use at least ₹1.")
      .max(PRICE_MAX_MINOR / 100, "That price is too high.")
      .transform((rupees) => Math.round(rupees * 100)),
  ),
});

export const promotionSchema = z
  .object({
    productKey,
    key,
    name: z.string().trim().min(2, "Give it a name.").max(60),
    percentOff: z.coerce.number().int().min(1, "Use 1 to 90.").max(90, "Use 1 to 90."),
    startsAt: optionalDate,
    endsAt: requiredDate,
    active: z.preprocess((value) => value === "on" || value === "true", z.boolean()),
  })
  .refine((value) => !value.startsAt || value.startsAt < value.endsAt, { message: "End after the start date.", path: ["endsAt"] });
