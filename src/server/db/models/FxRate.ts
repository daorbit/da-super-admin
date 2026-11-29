import mongoose, { Schema, type Model, type InferSchemaType, type Types } from "mongoose";
import { refreshModelInDev } from "@/server/db/define-model";

const fxRateSchema = new Schema(
  {
    base: { type: String, required: true, unique: true },
    rates: { USD: { type: Number, required: true } },
    fetchedAt: { type: Date, required: true },
    nextUpdateAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export type FxRateDocument = InferSchemaType<typeof fxRateSchema> & { _id: Types.ObjectId };

refreshModelInDev("FxRate");

export const FxRate: Model<FxRateDocument> =
  (mongoose.models.FxRate as Model<FxRateDocument> | undefined) ?? mongoose.model<FxRateDocument>("FxRate", fxRateSchema);
