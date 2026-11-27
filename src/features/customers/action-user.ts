import type { PlatformUser } from "@da-orbit/platform-connector";
import type { ActionUser } from "@/features/customers/components/UserActionDialogs";

export function actionUser(user: PlatformUser): ActionUser {
  return { id: user.id, email: user.email, role: user.role, status: user.status, audience: user.audience };
}
