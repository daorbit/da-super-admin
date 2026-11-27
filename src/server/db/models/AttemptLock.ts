import mongoose, { Schema, type Model, type InferSchemaType } from "mongoose";
import { refreshModelInDev } from "@/server/db/define-model";

const attemptLockSchema = new Schema({
  key: { type: String, required: true, unique: true },
  attempts: { type: Number, default: 0 },
  lockedUntil: { type: Date, default: null },
  expiresAt: { type: Date, required: true },
});

attemptLockSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type AttemptLockDocument = InferSchemaType<typeof attemptLockSchema>;

refreshModelInDev("AttemptLock");

export const AttemptLock: Model<AttemptLockDocument> = (mongoose.models.AttemptLock as Model<AttemptLockDocument> | undefined) ?? mongoose.model<AttemptLockDocument>("AttemptLock", attemptLockSchema);
