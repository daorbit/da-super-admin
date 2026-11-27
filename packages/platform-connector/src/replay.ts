export type ReplayStore = {
  claim(jti: string, expiresAt: Date): Promise<boolean>;
};

export function memoryReplayStore(): ReplayStore {
  const seen = new Map<string, number>();
  return {
    async claim(jti, expiresAt) {
      const now = Date.now();
      for (const [key, until] of seen) if (until <= now) seen.delete(key);
      if (seen.has(jti)) return false;
      seen.set(jti, expiresAt.getTime());
      return true;
    },
  };
}
