const formatters = new Map<string, Intl.NumberFormat>();

function formatter(currency: string) {
  const key = currency.toUpperCase();
  let value = formatters.get(key);
  if (!value) {
    value = new Intl.NumberFormat("en-IN", { style: "currency", currency: key, maximumFractionDigits: 2, minimumFractionDigits: 0 });
    formatters.set(key, value);
  }
  return value;
}

export function formatMoney(amountMinor: number, currency: string) {
  try {
    return formatter(currency).format(amountMinor / 100);
  } catch {
    return `${(amountMinor / 100).toFixed(2)} ${currency}`;
  }
}

export function formatTotals(totals: { currency: string; amountMinor: number }[]) {
  return totals.length ? totals.map((total) => formatMoney(total.amountMinor, total.currency)).join(" + ") : formatMoney(0, "INR");
}
