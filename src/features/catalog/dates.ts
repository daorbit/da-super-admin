import { OFFER_UTC_OFFSET, OFFER_UTC_OFFSET_MS } from "@/config/catalog";

const DAY_ONLY = /^\d{4}-\d{2}-\d{2}$/;

export function offerDayToDate(value: unknown) {
  if (value === "" || value == null) return null;
  const text = String(value);
  return DAY_ONLY.test(text) ? `${text}T00:00:00${OFFER_UTC_OFFSET}` : text;
}

export type OfferStatus = "on" | "off" | "scheduled" | "ended";

export function offerStatus(offer: { status: "active" | "paused"; startsAt: string | null; endsAt: string }, now = Date.now()): OfferStatus {
  if (offer.status === "paused") return "off";
  if (Date.parse(offer.endsAt) <= now) return "ended";
  if (offer.startsAt && Date.parse(offer.startsAt) > now) return "scheduled";
  return "on";
}

export function offerDayOf(iso: string | null) {
  if (!iso) return null;
  return new Date(Date.parse(iso) + OFFER_UTC_OFFSET_MS).toISOString().slice(0, 10);
}
