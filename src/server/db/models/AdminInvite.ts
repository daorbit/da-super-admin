import mongoose, { Schema, type Model, type InferSchemaType, type Types } from "mongoose";
import { refreshModelInDev } from "@/server/db/define-model";

const adminInviteSchema = new Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    roleId: { type: Schema.Types.ObjectId, ref: "Role", required: true },
    products: { type: [String], default: ["*"] },
    invitedBy: { type: Schema.Types.ObjectId, ref: "Admin", default: null },
    totpSecretEnc: { type: String, default: "", select: false },
    acceptedAt: { type: Date, default: null },
    revokedAt: { type: Date, default: null },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
);

adminInviteSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 });

export type AdminInviteDocument = InferSchemaType<typeof adminInviteSchema> & { _id: Types.ObjectId };

refreshModelInDev("AdminInvite");

export const AdminInvite: Model<AdminInviteDocument> = (mongoose.models.AdminInvite as Model<AdminInviteDocument> | undefined) ?? mongoose.model<AdminInviteDocument>("AdminInvite", adminInviteSchema);
