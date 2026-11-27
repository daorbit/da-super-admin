import mongoose, { Schema, type Model, type InferSchemaType, type Types } from "mongoose";
import { PRODUCT_CAPABILITIES, PRODUCT_KINDS, PRODUCT_STATUSES } from "@/config/products";
import { refreshModelInDev } from "@/server/db/define-model";

const productSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    kind: { type: String, enum: PRODUCT_KINDS, required: true },
    hostProductKey: { type: String, default: "" },
    baseUrl: { type: String, default: "" },
    healthPath: { type: String, default: "/api/health" },
    status: { type: String, enum: PRODUCT_STATUSES, default: "active" },
    plannedCapabilities: { type: [String], enum: PRODUCT_CAPABILITIES, default: [] },
    capabilities: { type: [String], enum: PRODUCT_CAPABILITIES, default: [] },
    connectorVersion: { type: String, default: "" },
    productKid: { type: String, default: "" },
    productPublicKey: { type: String, default: "" },
    lastHealth: {
      ok: { type: Boolean, default: null },
      latencyMs: { type: Number, default: null },
      at: { type: Date, default: null },
      error: { type: String, default: "" },
    },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export type ProductDocument = InferSchemaType<typeof productSchema> & { _id: Types.ObjectId };

refreshModelInDev("Product");

export const Product: Model<ProductDocument> = (mongoose.models.Product as Model<ProductDocument> | undefined) ?? mongoose.model<ProductDocument>("Product", productSchema);
