import { exportPKCS8, exportSPKI, generateKeyPair } from "jose";

const label = process.argv[2] ?? "super-admin";
const kid = `${label}-${new Date().toISOString().slice(0, 10)}`;

const { privateKey, publicKey } = await generateKeyPair("ES256", { extractable: true });
const privatePem = await exportPKCS8(privateKey);
const publicPem = await exportSPKI(publicKey);
const toBase64 = (pem: string) => Buffer.from(pem).toString("base64");

console.log("Add to the Super Admin's .env.local (keep it secret):\n");
console.log(`PLATFORM_SIGNING_KID="${kid}"`);
console.log(`PLATFORM_SIGNING_KEY="${toBase64(privatePem)}"`);
console.log("\nAdd to each product that verifies Super Admin calls (public, safe to share):\n");
console.log(`PLATFORM_PUBLIC_KEYS='${JSON.stringify({ [kid]: toBase64(publicPem) })}'`);
