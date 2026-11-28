import { z } from "zod";
import { PX_REVIEW_INTENTS, PX_ROLES } from "@/features/pexlora/types";

const userId = z.string().trim().regex(/^[a-f\d]{24}$/i, "Unknown user.");
const label = z.string().trim().max(254).default("");
const limit = z
  .string()
  .trim()
  .max(7)
  .regex(/^\d*$/, "Use a whole number, or leave it empty for the default.")
  .default("");

export const pxUserSchema = z.object({ userId, label });

export const pxRoleSchema = pxUserSchema.extend({ role: z.enum(PX_ROLES, "Choose a role.") });

export const pxLimitsSchema = pxUserSchema.extend({ files: limit, ai: limit });

export const pxModerationSchema = z.object({
  ids: z.array(z.string().regex(/^[a-f\d]{24}$/i)).min(1, "Choose at least one review.").max(25),
  intent: z.enum(PX_REVIEW_INTENTS),
});
