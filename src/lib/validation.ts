import { z } from "zod";
import { PASSWORD_MIN_LENGTH } from "@/config/site";
import { fail, type ActionState } from "@/lib/action-state";

export const VALIDATION_MESSAGE = "Check the highlighted fields.";

export function invalid(error: z.ZodError): ActionState {
  return fail(VALIDATION_MESSAGE, z.flattenError(error).fieldErrors as Record<string, string[]>);
}

export function formValues(formData: FormData, ...names: string[]) {
  return Object.fromEntries(names.map((name) => [name, String(formData.get(name) ?? "")]));
}

export const emailField = z.string().trim().toLowerCase().email("Enter a valid email address.").max(254);

export const passwordField = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `Use at least ${PASSWORD_MIN_LENGTH} characters.`)
  .max(200, "Use at most 200 characters.");

export const totpField = z
  .string()
  .trim()
  .regex(/^\d{6}$/, "Enter the 6-digit code from your authenticator app.");

export const objectIdField = z.string().regex(/^[a-f\d]{24}$/i, "Unknown record.");
