import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { routes } from "@/config/site";
import { AuthCard } from "@/features/auth/components/AuthCard";
import { VerifyForm } from "@/features/auth/components/VerifyForm";
import { readPendingCookie } from "@/server/auth/cookies";

export const metadata: Metadata = { title: "Verify" };

export default async function VerifyPage() {
  if (!(await readPendingCookie())) redirect(routes.signIn);
  return (
    <AuthCard title="Two-factor authentication" description="Enter the code from your authenticator app to finish signing in.">
      <VerifyForm />
    </AuthCard>
  );
}
