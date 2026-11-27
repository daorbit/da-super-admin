import bcrypt from "bcryptjs";

const ROUNDS = 12;

let dummyHash: Promise<string> | null = null;

function timingDummy() {
  dummyHash ??= bcrypt.hash("timing-equaliser", ROUNDS);
  return dummyHash;
}

export function hashPassword(password: string) {
  return bcrypt.hash(password, ROUNDS);
}

export async function verifyPasswordSafely(password: string, hash: string | null | undefined) {
  const matches = await bcrypt.compare(password, hash || (await timingDummy()));
  return Boolean(hash) && matches;
}
