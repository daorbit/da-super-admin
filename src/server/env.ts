function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}

function secret(name: string): string {
  const value = required(name);
  if (value.length < 32) throw new Error(`${name} must be at least 32 characters`);
  return value;
}

export const env = {
  get mongodbUri() {
    return required("SUPER_ADMIN_MONGODB_URI");
  },
  get mongodbDbName() {
    return process.env.MONGODB_DB_NAME ?? "da_super_admin";
  },
  get appUrl() {
    return (process.env.APP_URL ?? "http://localhost:5780").replace(/\/$/, "");
  },
  get sessionSecret() {
    return secret("SESSION_SECRET");
  },
  get encryptionKey() {
    return secret("ENCRYPTION_KEY");
  },
  get ipHashSalt() {
    return required("IP_HASH_SALT");
  },
  get signingKey() {
    return { kid: required("PLATFORM_SIGNING_KID"), privateKey: required("PLATFORM_SIGNING_KEY") };
  },
  get hasSigningKey() {
    return Boolean(process.env.PLATFORM_SIGNING_KID && process.env.PLATFORM_SIGNING_KEY);
  },
  get exchangeRateApiKey() {
    return process.env.EXCHANGERATE_API_KEY ?? null;
  },
  get cronSecret() {
    return process.env.CRON_SECRET ?? null;
  },
  isProduction: process.env.NODE_ENV === "production",
};
