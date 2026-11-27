import mongoose, { Schema, type Model, type InferSchemaType, type Types } from "mongoose";
import { refreshModelInDev } from "@/server/db/define-model";

const adminSessionSchema = new Schema(
  {
    adminId: { type: Schema.Types.ObjectId, ref: "Admin", required: true, index: true },
    jti: { type: String, required: true, unique: true },
    ip: { type: String, default: "" },
    userAgent: { type: String, default: "" },
    lastSeenAt: { type: Date, default: Date.now },
    stepUpAt: { type: Date, default: null },
    revokedAt: { type: Date, default: null },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
);

adminSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
adminSessionSchema.index({ adminId: 1, revokedAt: 1, expiresAt: -1 });

export type AdminSessionDocument = InferSchemaType<typeof adminSessionSchema> & { _id: Types.ObjectId };

refreshModelInDev("AdminSession");

export const AdminSession: Model<AdminSessionDocument> = (mongoose.models.AdminSession as Model<AdminSessionDocument> | undefined) ?? mongoose.model<AdminSessionDocument>("AdminSession", adminSessionSchema);
