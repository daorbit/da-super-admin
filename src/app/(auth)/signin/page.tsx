import type { Metadata } from "next";
import { AuthCard } from "@/features/auth/components/AuthCard";
import { SignInForm } from "@/features/auth/components/SignInForm";
import { NEXT_PARAM, safeNextPath } from "@/lib/next-path";

export const metadata: Metadata = { title: "Sign In" };

export default async function SignInPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const raw = (await searchParams)[NEXT_PARAM];
  const next = safeNextPath(typeof raw === "string" ? raw : null) ?? undefined;
  return (
    <AuthCard step="Step 1 of 2" title="Sign in to the console" description="Administrators only. Use the email you were invited with.">
      <SignInForm next={next} />
    </AuthCard>
  );
}
