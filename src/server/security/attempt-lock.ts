import { connectToDatabase } from "@/server/db/connect";
import { isDuplicateKeyError } from "@/server/db/define-model";
import { AttemptLock } from "@/server/db/models/AttemptLock";

const MAX_ATTEMPTS = 5;
const LOCK_MS = 15 * 60 * 1000;
const MEMORY_MS = 60 * 60 * 1000;

async function countAttempt(key: string, now: number) {
  const update = {
    $inc: { attempts: 1 },
    $set: { lockedUntil: null, expiresAt: new Date(now + MEMORY_MS) },
  };
  try {
    return await AttemptLock.findOneAndUpdate({ key }, update, { upsert: true, returnDocument: "after" }).lean();
  } catch (error) {
    if (!isDuplicateKeyError(error)) throw error;
    return AttemptLock.findOneAndUpdate({ key }, update, { returnDocument: "after" }).lean();
  }
}

export async function lockedUntil(key: string): Promise<Date | null> {
  await connectToDatabase();
  const row = await AttemptLock.findOne({ key }).select("lockedUntil").lean();
  return row?.lockedUntil && row.lockedUntil.getTime() > Date.now() ? row.lockedUntil : null;
}

export async function recordFailedAttempt(key: string): Promise<Date | null> {
  await connectToDatabase();
  const now = Date.now();
  const counted = await countAttempt(key, now);
  if ((counted?.attempts ?? 0) < MAX_ATTEMPTS) return null;
  const until = new Date(now + LOCK_MS);
  await AttemptLock.updateOne({ key }, { $set: { attempts: 0, lockedUntil: until, expiresAt: until } });
  return until;
}

export async function clearAttempts(...keys: string[]) {
  await connectToDatabase();
  await AttemptLock.deleteMany({ key: { $in: keys } });
}
