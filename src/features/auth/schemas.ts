import { z } from "zod";
import { authCopy } from "@/features/auth/copy";
import { emailField, passwordField, totpField } from "@/lib/validation";

export const signInSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Enter your password.").max(200),
  next: z.string().max(500).optional(),
});

export const codeSchema = z.object({ code: totpField });

export const acceptInviteSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your name.").max(80),
    password: passwordField,
    confirm: z.string(),
    code: totpField,
  })
  .refine((value) => value.password === value.confirm, { path: ["confirm"], message: authCopy.passwordsDiffer });

export const changePasswordSchema = z
  .object({
    current: z.string().min(1, "Enter your current password."),
    password: passwordField,
    confirm: z.string(),
  })
  .refine((value) => value.password === value.confirm, { path: ["confirm"], message: authCopy.passwordsDiffer });
