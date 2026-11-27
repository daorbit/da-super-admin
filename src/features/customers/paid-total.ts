import type { PlatformPayment } from "@da-orbit/platform-connector";

export function paidTotals(payments: PlatformPayment[]) {
  const totals = new Map<string, number>();
  for (const payment of payments) {
    if (payment.status !== "paid") continue;
    totals.set(payment.currency, (totals.get(payment.currency) ?? 0) + payment.amountMinor);
  }
  return [...totals].map(([currency, amountMinor]) => ({ currency, amountMinor }));
}
