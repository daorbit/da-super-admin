import { PRODUCT_USER_ROLES, USER_AUDIENCES } from "@da-orbit/platform-connector";
import { z } from "zod";

const productKey = z.string().trim().min(1).max(40);
const externalId = z.string().trim().min(1).max(120);
const label = z.string().trim().max(254).default("");

export const userTargetSchema = z.object({ productKey, userId: externalId, label });

export const userRoleSchema = userTargetSchema.extend({ role: z.enum(PRODUCT_USER_ROLES, "Choose a role.") });

export const userAudienceSchema = userTargetSchema.extend({ audience: z.enum(USER_AUDIENCES, "Choose internal or external.") });

export const userStatusSchema = userTargetSchema.extend({
  status: z.enum(["active", "suspended"], "Choose a status."),
  reason: z.string().trim().max(300).default(""),
});

export const workspaceTargetSchema = z.object({ productKey, workspaceId: externalId, label });

export type UserTarget = z.infer<typeof userTargetSchema>;
