import mongoose, { Schema, type Model, type InferSchemaType, type Types } from "mongoose";
import { PLAN_LADDERS, PLAN_STATUSES } from "@/config/catalog";
import { refreshModelInDev } from "@/server/db/define-model";

const catalogPlanSchema = new Schema(
  {
    productKey: { type: String, required: true, trim: true, lowercase: true },
    key: { type: String, required: true, trim: true },
    ladder: { type: String, enum: PLAN_LADDERS, default: "pass" },
    status: { type: String, enum: PLAN_STATUSES, default: "active" },
    featured: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 0 },
    currentVersion: { type: Number, default: 0 },
  },
  { timestamps: true },
);

catalogPlanSchema.index({ productKey: 1, key: 1 }, { unique: true });

export type CatalogPlanDocument = InferSchemaType<typeof catalogPlanSchema> & { _id: Types.ObjectId };

refreshModelInDev("CatalogPlan");

export const CatalogPlan: Model<CatalogPlanDocument> =
  (mongoose.models.CatalogPlan as Model<CatalogPlanDocument> | undefined) ?? mongoose.model<CatalogPlanDocument>("CatalogPlan", catalogPlanSchema);
