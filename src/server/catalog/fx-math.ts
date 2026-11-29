const MINOR_PER_UNIT = 100;

export function convertCharmPrice(baseMinor: number, rate: number) {
  if (baseMinor <= 0) return 0;
  const units = Math.max(1, Math.ceil((baseMinor * rate) / MINOR_PER_UNIT));
  return units * MINOR_PER_UNIT - 1;
}
