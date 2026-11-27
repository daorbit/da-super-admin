import { PLATFORM_PERMISSIONS } from "@da-orbit/platform-connector";
import mongoose, { Schema, type Model, type InferSchemaType, type Types } from "mongoose";
import { refreshModelInDev } from "@/server/db/define-model";

const roleSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    system: { type: Boolean, default: false },
    permissions: { type: [String], enum: PLATFORM_PERMISSIONS, default: [] },
    createdBy: { type: Schema.Types.ObjectId, ref: "Admin", default: null },
  },
  { timestamps: true },
);

export type RoleDocument = InferSchemaType<typeof roleSchema> & { _id: Types.ObjectId };

refreshModelInDev("Role");

export const Role: Model<RoleDocument> = (mongoose.models.Role as Model<RoleDocument> | undefined) ?? mongoose.model<RoleDocument>("Role", roleSchema);
