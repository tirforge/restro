import { describe, expect, it } from "vitest";

import { DEFAULT_SEED_ADMIN, resolveSeedAdmin } from "./seed-admin";

describe("resolveSeedAdmin", () => {
  it("falls back to the dev default when no env is set", () => {
    expect(resolveSeedAdmin({})).toEqual(DEFAULT_SEED_ADMIN);
  });

  it("refuses to seed the hardcoded dev admin in production", () => {
    expect(() =>
      resolveSeedAdmin({ NODE_ENV: "production" }),
    ).toThrow(/SEED_ADMIN_PHONE/);
  });

  it("uses env-provided values, trimmed", () => {
    expect(
      resolveSeedAdmin({
        NODE_ENV: "production",
        SEED_ADMIN_PHONE: "  +919876543210 ",
        SEED_ADMIN_NAME: "  Priya Rao ",
        SEED_ADMIN_EMAIL: " priya@example.com ",
      }),
    ).toEqual({
      phone: "+919876543210",
      name: "Priya Rao",
      email: "priya@example.com",
    });
  });

  it("does not leak the dev default name/email onto a custom phone", () => {
    expect(
      resolveSeedAdmin({ SEED_ADMIN_PHONE: "+919876543210" }),
    ).toEqual({
      phone: "+919876543210",
      name: "Admin",
      email: null,
    });
  });

  it("treats whitespace-only env values as unset", () => {
    expect(
      resolveSeedAdmin({ SEED_ADMIN_PHONE: "   ", SEED_ADMIN_NAME: " " }),
    ).toEqual(DEFAULT_SEED_ADMIN);
  });

  it("rejects a malformed phone", () => {
    expect(() =>
      resolveSeedAdmin({ SEED_ADMIN_PHONE: "9876543210" }),
    ).toThrow(/SEED_ADMIN_PHONE/);
  });

  it("rejects a malformed email", () => {
    expect(() =>
      resolveSeedAdmin({
        SEED_ADMIN_PHONE: "+919876543210",
        SEED_ADMIN_EMAIL: "not-an-email",
      }),
    ).toThrow(/SEED_ADMIN_EMAIL/);
  });
});
