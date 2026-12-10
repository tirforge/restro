import { createHmac, randomInt } from "node:crypto";

/** Generate a random 6-digit numeric OTP code. */
export const generateOtpCode = (): string =>
  randomInt(0, 1_000_000).toString().padStart(6, "0");

/** HMAC-hash an OTP code with AUTH_SECRET so raw codes are never stored. */
export const hashOtpCode = (code: string): string => {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    throw new Error("AUTH_SECRET is not set.");
  }
  return createHmac("sha256", secret).update(code).digest("hex");
};

/**
 * Dev-only OTP bypass. When `DEV_OTP_BYPASS=true`, OTP codes are logged to
 * the server console instead of being texted via Twilio, so login and guest
 * ordering work without SMS credentials. NEVER enable in production — and
 * as a safety net it is ignored entirely when `NODE_ENV=production`
 * (matching the `DEV_ADMIN_USER_ID` gate in `lib/auth-helpers.ts`), so a
 * misconfigured production host cannot fall back to the fixed dev code.
 */
export const isDevOtpBypass = (): boolean =>
  process.env.NODE_ENV !== "production" &&
  process.env.DEV_OTP_BYPASS === "true";

/** The OTP code issued while the dev bypass is active. Defaults to "123456". */
export const getDevOtpCode = (): string =>
  process.env.DEV_OTP_CODE || "123456";
