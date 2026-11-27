import mongoose, { Schema, type Model, type InferSchemaType, type Types } from "mongoose";
import { refreshModelInDev } from "@/server/db/define-model";

export const ADMIN_STATUSES = ["active", "disabled"] as const;
export type AdminStatus = (typeof ADMIN_STATUSES)[number];

const adminSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    totpSecretEnc: { type: String, required: true, select: false },
    lastTotpCode: { type: String, default: "", select: false },
    lastTotpAt: { type: Date, default: null, select: false },
    status: { type: String, enum: ADMIN_STATUSES, default: "active" },
    lastLoginAt: { type: Date, default: null },
    invitedBy: { type: Schema.Types.ObjectId, ref: "Admin", default: null },
  },
  { timestamps: true },
);

export type AdminDocument = InferSchemaType<typeof adminSchema> & { _id: Types.ObjectId };

refreshModelInDev("Admin");

export const Admin: Model<AdminDocument> = (mongoose.models.Admin as Model<AdminDocument> | undefined) ?? mongoose.model<AdminDocument>("Admin", adminSchema);
