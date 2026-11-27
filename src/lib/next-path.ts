export const NEXT_PARAM = "next";

export function safeNextPath(value: string | null | undefined): string | null {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return null;
  return value;
}

export function withNextParam(path: string, next: string) {
  return next && next !== "/" ? `${path}?${NEXT_PARAM}=${encodeURIComponent(next)}` : path;
}
