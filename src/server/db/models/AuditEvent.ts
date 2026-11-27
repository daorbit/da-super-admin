import mongoose, { Schema, type Model, type InferSchemaType, type Types } from "mongoose";
import { refreshModelInDev } from "@/server/db/define-model";

export const AUDIT_OUTCOMES = ["ok", "denied", "failed"] as const;
export type AuditOutcome = (typeof AUDIT_OUTCOMES)[number];

export const ACTOR_TYPES = ["admin", "system", "product"] as const;
export type ActorType = (typeof ACTOR_TYPES)[number];

const auditEventSchema = new Schema(
  {
    seq: { type: Number, required: true, unique: true },
    at: { type: Date, required: true },
    actor: {
      type: { type: String, enum: ACTOR_TYPES, required: true },
      id: { type: String, default: "" },
      email: { type: String, default: "" },
    },
    action: { type: String, required: true },
    product: { type: String, default: "" },
    target: {
      kind: { type: String, default: "" },
      id: { type: String, default: "" },
      label: { type: String, default: "" },
    },
    before: { type: Schema.Types.Mixed, default: null },
    after: { type: Schema.Types.Mixed, default: null },
    reason: { type: String, default: "" },
    outcome: { type: String, enum: AUDIT_OUTCOMES, default: "ok" },
    ip: { type: String, default: "" },
    userAgent: { type: String, default: "" },
    requestId: { type: String, default: "" },
    prevHash: { type: String, required: true },
    hash: { type: String, required: true },
  },
  { versionKey: false },
);

auditEventSchema.index({ at: -1 });
auditEventSchema.index({ action: 1, seq: -1 });
auditEventSchema.index({ "actor.id": 1, seq: -1 });
auditEventSchema.index({ product: 1, seq: -1 });

export type AuditEventDocument = InferSchemaType<typeof auditEventSchema> & { _id: Types.ObjectId };

refreshModelInDev("AuditEvent");

export const AuditEvent: Model<AuditEventDocument> = (mongoose.models.AuditEvent as Model<AuditEventDocument> | undefined) ?? mongoose.model<AuditEventDocument>("AuditEvent", auditEventSchema);
