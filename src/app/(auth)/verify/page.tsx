import { ShieldCheck } from "lucide-react";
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
    <AuthCard
      icon={ShieldCheck}
      step="Step 2 of 2"
      title="Enter your code"
      description="Open your authenticator app and type the 6-digit code for DA Orbit Console. We'll sign you in as soon as it's complete."
    >
      <VerifyForm />
    </AuthCard>
  );
}
