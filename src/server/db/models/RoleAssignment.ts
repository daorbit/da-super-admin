import mongoose, { Schema, type Model, type InferSchemaType, type Types } from "mongoose";
import { refreshModelInDev } from "@/server/db/define-model";

export const ALL_PRODUCTS = "*";

const roleAssignmentSchema = new Schema(
  {
    adminId: { type: Schema.Types.ObjectId, ref: "Admin", required: true, index: true },
    roleId: { type: Schema.Types.ObjectId, ref: "Role", required: true, index: true },
    products: { type: [String], default: [ALL_PRODUCTS] },
    grantedBy: { type: Schema.Types.ObjectId, ref: "Admin", default: null },
    expiresAt: { type: Date, default: null },
  },
  { timestamps: true },
);

roleAssignmentSchema.index({ adminId: 1, roleId: 1 }, { unique: true });

export type RoleAssignmentDocument = InferSchemaType<typeof roleAssignmentSchema> & { _id: Types.ObjectId };

refreshModelInDev("RoleAssignment");

export const RoleAssignment: Model<RoleAssignmentDocument> = (mongoose.models.RoleAssignment as Model<RoleAssignmentDocument> | undefined) ?? mongoose.model<RoleAssignmentDocument>("RoleAssignment", roleAssignmentSchema);
