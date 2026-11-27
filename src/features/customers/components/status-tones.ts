import type { PaymentStatus, SubscriptionStatus } from "@da-orbit/platform-connector";
import type { BadgeTone } from "@/components/ui/Badge";

export const SUBSCRIPTION_STATUS: Record<SubscriptionStatus, { label: string; tone: BadgeTone }> = {
  active: { label: "Active", tone: "success" },
  trialing: { label: "Trial", tone: "accent" },
  past_due: { label: "Payment failing", tone: "danger" },
  cancelled: { label: "Cancelled", tone: "neutral" },
  expired: { label: "Expired", tone: "neutral" },
};

export const PAYMENT_STATUS: Record<PaymentStatus, { label: string; tone: BadgeTone }> = {
  paid: { label: "Paid", tone: "success" },
  created: { label: "Started", tone: "neutral" },
  failed: { label: "Failed", tone: "danger" },
  refunded: { label: "Refunded", tone: "warning" },
};

export const CYCLE_LABELS: Record<string, string> = { monthly: "Monthly", yearly: "Yearly", once: "One-time" };
