import type { Metadata } from "next";
import { AuthCard } from "@/features/auth/components/AuthCard";
import { InviteForm } from "@/features/auth/components/InviteForm";
import { authCopy } from "@/features/auth/copy";
import { findOpenInvite } from "@/server/admins/invites";
import { totpQrDataUrl } from "@/server/auth/totp";

export const metadata: Metadata = { title: "Accept Invite" };

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const invite = await findOpenInvite(token);

  if (!invite) {
    return <AuthCard title="Invite unavailable" description={authCopy.inviteInvalid} />;
  }

  const qrDataUrl = await totpQrDataUrl(invite.email, invite.totpSecret);
  return (
    <AuthCard title="Join the console" description="Create your administrator account. Two-factor authentication is required.">
      <InviteForm token={token} email={invite.email} qrDataUrl={qrDataUrl} secret={invite.totpSecret} />
    </AuthCard>
  );
}
