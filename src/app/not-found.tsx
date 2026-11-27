import { ButtonLink } from "@/components/ui/ButtonLink";
import { routes } from "@/config/site";
import { AuthCard } from "@/features/auth/components/AuthCard";

export default function NotFound() {
  return (
    <AuthCard title="Page not found" description="This page doesn't exist, or you don't have access to it.">
      <ButtonLink href={routes.home} variant="default" fullWidth>
        Back to Overview
      </ButtonLink>
    </AuthCard>
  );
}
