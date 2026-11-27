export function scopeLabel(products: "*" | string[], names: Record<string, string>) {
  if (products === "*") return "All products";
  return products.map((key) => names[key] ?? key).join(", ");
}
