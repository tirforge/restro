export interface SeedAdmin {
  readonly phone: string;
  readonly name: string;
  readonly email: string | null;
}

/** Existing dev admin, kept as the non-production fallback only. */
export const DEFAULT_SEED_ADMIN: SeedAdmin = {
  phone: "+917597365803",
  name: "Dharmendra Soni",
  email: "soni@elitale.com",
};

const PHONE_PATTERN = /^\+[1-9]\d{7,14}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const trimmed = (value: string | undefined): string =>
  value?.trim() ?? "";

/**
 * Resolve the admin `prisma/seed.ts` should upsert from `SEED_ADMIN_*` env.
 *
 * - No `SEED_ADMIN_PHONE`: dev gets `DEFAULT_SEED_ADMIN` so local seeding
 *   keeps working unchanged; production throws instead of silently seeding
 *   the hardcoded personal admin into a real deployment.
 * - Custom phone: name/email come only from env (name defaults to "Admin",
 *   email to null) — the dev default's personal name/email never leak onto
 *   someone else's admin row.
 */
export const resolveSeedAdmin = (
  env: Readonly<Record<string, string | undefined>>,
): SeedAdmin => {
  const phone = trimmed(env.SEED_ADMIN_PHONE);

  if (!phone) {
    if (env.NODE_ENV === "production") {
      throw new Error(
        "SEED_ADMIN_PHONE is required when NODE_ENV=production. " +
          "Set SEED_ADMIN_PHONE (E.164), and optionally SEED_ADMIN_NAME / SEED_ADMIN_EMAIL.",
      );
    }
    return DEFAULT_SEED_ADMIN;
  }

  if (!PHONE_PATTERN.test(phone)) {
    throw new Error(
      `SEED_ADMIN_PHONE must be E.164 (e.g. +919876543210), got "${phone}".`,
    );
  }

  const email = trimmed(env.SEED_ADMIN_EMAIL) || null;
  if (email && !EMAIL_PATTERN.test(email)) {
    throw new Error(`SEED_ADMIN_EMAIL is malformed: "${email}".`);
  }

  return {
    phone,
    name: trimmed(env.SEED_ADMIN_NAME) || "Admin",
    email,
  };
};
