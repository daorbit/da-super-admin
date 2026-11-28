import type { UserSecurity } from "@da-orbit/platform-connector";
import { formatDateTime } from "@/lib/format";

type Fact = { label: string; value: string };

const ISO_TIME = /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z/g;

const readable = (value: string) => value.replace(ISO_TIME, (match) => `${formatDateTime(match)},`).replace(/,\s*$/, "");

const TWO_FACTOR = "Two-factor authentication";
const SCREEN_LOCK = "Screen lock";
const SHOWN_ELSEWHERE = new Set(["Account type", TWO_FACTOR, SCREEN_LOCK]);

const isOn = (facts: Fact[], label: string) => facts.find((fact) => fact.label === label)?.value === "On";

export function securityOf(detail: { security?: UserSecurity; facts: Fact[] }) {
  if (detail.security) return { twoFactorOn: detail.security.totpEnabled, screenLockOn: detail.security.screenLockEnabled };
  return { twoFactorOn: isOn(detail.facts, TWO_FACTOR), screenLockOn: isOn(detail.facts, SCREEN_LOCK) };
}

export function remainingFacts(facts: Fact[]) {
  return facts.filter((fact) => !SHOWN_ELSEWHERE.has(fact.label)).map((fact) => ({ ...fact, value: readable(fact.value) }));
}
