import mongoose, { Schema, type Model, type InferSchemaType, type Types } from "mongoose";
import { refreshModelInDev } from "@/server/db/define-model";

export const LINK_METHODS = ["auto_email", "manual"] as const;

const productAccountSchema = new Schema(
  {
    personId: { type: Schema.Types.ObjectId, ref: "Person", default: null, index: true },
    productKey: { type: String, required: true },
    externalId: { type: String, required: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    linkMethod: { type: String, enum: LINK_METHODS, default: "auto_email" },
    snapshot: {
      name: { type: String, default: "" },
      planName: { type: String, default: "" },
      planStatus: { type: String, default: "" },
      status: { type: String, default: "active" },
      createdAt: { type: Date, default: null },
      lastActiveAt: { type: Date, default: null },
    },
    syncedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

productAccountSchema.index({ productKey: 1, externalId: 1 }, { unique: true });

export type ProductAccountDocument = InferSchemaType<typeof productAccountSchema> & { _id: Types.ObjectId };

refreshModelInDev("ProductAccount");

export const ProductAccount: Model<ProductAccountDocument> =
  (mongoose.models.ProductAccount as Model<ProductAccountDocument> | undefined) ??
  mongoose.model<ProductAccountDocument>("ProductAccount", productAccountSchema);
