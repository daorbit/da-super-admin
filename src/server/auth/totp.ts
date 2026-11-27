import { ScureBase32Plugin } from "@otplib/plugin-base32-scure";
import { NodeCryptoPlugin } from "@otplib/plugin-crypto-node";
import { TOTP } from "otplib";
import QRCode from "qrcode";
import { site } from "@/config/site";

const totp = new TOTP({
  issuer: site.name,
  crypto: new NodeCryptoPlugin(),
  base32: new ScureBase32Plugin(),
});

export const TOTP_REUSE_WINDOW_MS = 90_000;

export function generateTotpSecret(): string {
  return totp.generateSecret();
}

export function totpKeyUri(email: string, secret: string): string {
  return totp.toURI({ label: email, secret });
}

export function totpQrDataUrl(email: string, secret: string): Promise<string> {
  return QRCode.toDataURL(totpKeyUri(email, secret), { margin: 1, width: 192 });
}

export async function verifyTotpCode(code: string, secret: string): Promise<boolean> {
  const result = await totp.verify(code, { secret, epochTolerance: 30 });
  return result.valid;
}

export function isReusedCode(code: string, lastCode: string | null | undefined, lastAt: Date | null | undefined) {
  return Boolean(lastCode && lastAt && lastCode === code && Date.now() - lastAt.getTime() < TOTP_REUSE_WINDOW_MS);
}
