import mongoose, { Schema, type Model, type InferSchemaType, type Types } from "mongoose";
import { RELEASE_REASONS } from "@/config/catalog";
import { refreshModelInDev } from "@/server/db/define-model";

const catalogReleaseSchema = new Schema(
  {
    productKey: { type: String, required: true, trim: true, lowercase: true },
    version: { type: Number, required: true },
    reason: { type: String, enum: RELEASE_REASONS, required: true },
    planVersionIds: { type: [Schema.Types.ObjectId], default: [] },
    promotionIds: { type: [Schema.Types.ObjectId], default: [] },
    payload: { type: Schema.Types.Mixed, required: true },
    checksum: { type: String, required: true },
    publishedBy: { type: String, default: "" },
    publishedAt: { type: Date, default: () => new Date() },
  },
  { timestamps: true },
);

catalogReleaseSchema.index({ productKey: 1, version: -1 }, { unique: true });

export type CatalogReleaseDocument = InferSchemaType<typeof catalogReleaseSchema> & { _id: Types.ObjectId };

refreshModelInDev("CatalogRelease");

export const CatalogRelease: Model<CatalogReleaseDocument> =
  (mongoose.models.CatalogRelease as Model<CatalogReleaseDocument> | undefined) ??
  mongoose.model<CatalogReleaseDocument>("CatalogRelease", catalogReleaseSchema);
