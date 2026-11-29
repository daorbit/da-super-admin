import mongoose, { Schema, type Model, type InferSchemaType, type Types } from "mongoose";
import { CATALOG_CURRENCIES, PRICE_CYCLES } from "@/config/catalog";
import { refreshModelInDev } from "@/server/db/define-model";

const priceSchema = new Schema(
  {
    currency: { type: String, enum: CATALOG_CURRENCIES, required: true },
    cycle: { type: String, enum: PRICE_CYCLES, default: "once" },
    amountMinor: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const planVersionSchema = new Schema(
  {
    planId: { type: Schema.Types.ObjectId, ref: "CatalogPlan", required: true },
    version: { type: Number, required: true },
    name: { type: String, required: true, trim: true },
    accessDays: { type: Number, default: null },
    prices: { type: [priceSchema], default: [] },
    fxRate: { type: Number, default: null },
    source: { type: String, enum: ["import", "admin", "fx"], required: true },
    publishedBy: { type: String, default: "" },
    effectiveFrom: { type: Date, default: () => new Date() },
  },
  { timestamps: true },
);

planVersionSchema.index({ planId: 1, version: -1 }, { unique: true });

export type PlanVersionDocument = InferSchemaType<typeof planVersionSchema> & { _id: Types.ObjectId };

refreshModelInDev("PlanVersion");

export const PlanVersion: Model<PlanVersionDocument> =
  (mongoose.models.PlanVersion as Model<PlanVersionDocument> | undefined) ?? mongoose.model<PlanVersionDocument>("PlanVersion", planVersionSchema);
