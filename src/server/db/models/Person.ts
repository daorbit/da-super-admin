import mongoose, { Schema, type Model, type InferSchemaType, type Types } from "mongoose";
import { refreshModelInDev } from "@/server/db/define-model";

const personSchema = new Schema(
  {
    primaryEmail: { type: String, required: true, unique: true, lowercase: true, trim: true },
    displayName: { type: String, default: "", trim: true },
  },
  { timestamps: true },
);

export type PersonDocument = InferSchemaType<typeof personSchema> & { _id: Types.ObjectId };

refreshModelInDev("Person");

export const Person: Model<PersonDocument> = (mongoose.models.Person as Model<PersonDocument> | undefined) ?? mongoose.model<PersonDocument>("Person", personSchema);
