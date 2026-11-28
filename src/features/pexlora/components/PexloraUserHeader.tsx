import type { ReactNode } from "react";
import { ProfileHeader } from "@/features/customers/components/ProfileHeader";
import { PxPlanBadge, PxRoleBadges, PxSignInBadges } from "@/features/pexlora/components/PexloraBadges";
import type { PxUser } from "@/features/pexlora/types";
import { formatDate, formatRelative } from "@/lib/format";

type PexloraUserHeaderProps = { user: PxUser; lastActiveAt: string | null; actions?: ReactNode };

export function PexloraUserHeader({ user, lastActiveAt, actions }: PexloraUserHeaderProps) {
  return (
    <ProfileHeader
      user={user}
      actions={actions}
      facts={[
        { label: "Role", value: <PxRoleBadges user={user} /> },
        { label: "Plan", value: <PxPlanBadge user={user} showEnd={false} /> },
        { label: "Signs in with", value: <PxSignInBadges user={user} /> },
        { label: "Joined", value: formatDate(user.joined) },
        { label: "Last active", value: formatRelative(lastActiveAt) },
      ]}
    />
  );
}
