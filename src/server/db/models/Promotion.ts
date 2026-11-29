import mongoose, { Schema, type Model, type InferSchemaType, type Types } from "mongoose";
import { PROMOTION_KINDS, PROMOTION_SOURCES, PROMOTION_STATUSES } from "@/config/catalog";
import { refreshModelInDev } from "@/server/db/define-model";

const promotionSchema = new Schema(
  {
    productKey: { type: String, required: true, trim: true, lowercase: true },
    key: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    kind: { type: String, enum: PROMOTION_KINDS, default: "percent" },
    value: { type: Number, required: true, min: 1, max: 100 },
    planKeys: { type: [String], default: [] },
    startsAt: { type: Date, default: null },
    endsAt: { type: Date, required: true },
    status: { type: String, enum: PROMOTION_STATUSES, default: "active" },
    source: { type: String, enum: PROMOTION_SOURCES, default: "seasonal" },
    updatedBy: { type: String, default: "" },
  },
  { timestamps: true },
);

promotionSchema.index({ productKey: 1, key: 1 }, { unique: true });

export type PromotionDocument = InferSchemaType<typeof promotionSchema> & { _id: Types.ObjectId };

refreshModelInDev("Promotion");

export const Promotion: Model<PromotionDocument> =
  (mongoose.models.Promotion as Model<PromotionDocument> | undefined) ?? mongoose.model<PromotionDocument>("Promotion", promotionSchema);
