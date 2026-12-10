import { describe, expect, it } from "vitest";

import type { BusinessHoursDTO } from "@/types/settings";

import { getOpenNowStatus, parseBusinessHoursJson } from "./business-hours";

const day = (
  d: number,
  patch: Partial<BusinessHoursDTO> = {},
): BusinessHoursDTO => ({
  day: d,
  isClosed: false,
  opensAt: "11:00",
  closesAt: "23:00",
  ...patch,
});

const allDays = (patch: Partial<BusinessHoursDTO> = {}): BusinessHoursDTO[] =>
  [0, 1, 2, 3, 4, 5, 6].map((d) => day(d, patch));

describe("parseBusinessHoursJson", () => {
  it("keeps well-formed days", () => {
    const parsed = parseBusinessHoursJson([
      { day: 1, isClosed: false, opensAt: "11:00", closesAt: "23:00" },
    ]);
    expect(parsed).toEqual([
      { day: 1, isClosed: false, opensAt: "11:00", closesAt: "23:00" },
    ]);
  });

  it("returns null for missing or non-array values", () => {
    expect(parseBusinessHoursJson(null)).toBeNull();
    expect(parseBusinessHoursJson(undefined)).toBeNull();
    expect(parseBusinessHoursJson({ day: 1 })).toBeNull();
    expect(parseBusinessHoursJson([])).toBeNull();
  });

  it("drops malformed days and keeps the rest", () => {
    const parsed = parseBusinessHoursJson([
      { day: 9, isClosed: false, opensAt: "11:00", closesAt: "23:00" },
      { day: 2, isClosed: 1, opensAt: "11:00", closesAt: "23:00" },
      { day: 3, isClosed: false, opensAt: 11, closesAt: "23:00" },
      { day: 4, isClosed: false, opensAt: "10:00", closesAt: "22:00" },
      "nope",
    ]);
    expect(parsed).toEqual([
      { day: 4, isClosed: false, opensAt: "10:00", closesAt: "22:00" },
    ]);
  });
});

// 2026-01-05 is a Monday. IST = UTC+5:30, so 12:00 IST = 06:30 UTC.
const MONDAY_NOON_IST = new Date("2026-01-05T06:30:00.000Z");

describe("getOpenNowStatus", () => {
  it("reports open during today's hours", () => {
    const status = getOpenNowStatus(allDays(), MONDAY_NOON_IST);
    expect(status.state).toBe("open");
    expect(status.label).toBe("Open now");
    expect(status.detail).toBe("Closes 23:00");
  });

  it("reports closed before opening, with today's open time", () => {
    // Monday 09:00 IST
    const status = getOpenNowStatus(
      allDays(),
      new Date("2026-01-05T03:30:00.000Z"),
    );
    expect(status.state).toBe("closed");
    expect(status.detail).toBe("Opens 11:00 today");
  });

  it("reports the next open day after closing time", () => {
    // Monday 23:30 IST — Tuesday is next.
    const status = getOpenNowStatus(
      allDays(),
      new Date("2026-01-05T18:00:00.000Z"),
    );
    expect(status.state).toBe("closed");
    expect(status.detail).toBe("Opens Tue 11:00");
  });

  it("stays open past midnight for an overnight span", () => {
    // Sunday 18:00–02:00; Monday 01:00 IST = Sunday 19:30 UTC.
    const hours = allDays().map((h) =>
      h.day === 0 ? day(0, { opensAt: "18:00", closesAt: "02:00" }) : h,
    );
    const status = getOpenNowStatus(
      hours,
      new Date("2026-01-04T19:30:00.000Z"),
    );
    expect(status.state).toBe("open");
    expect(status.detail).toBe("Closes 02:00");
  });

  it("skips a closed day when looking for the next opening", () => {
    const hours = allDays().map((h) =>
      h.day === 1 ? day(1, { isClosed: true }) : h,
    );
    const status = getOpenNowStatus(hours, MONDAY_NOON_IST);
    expect(status.state).toBe("closed");
    expect(status.detail).toBe("Opens Tue 11:00");
  });

  it("wraps to the same weekday next week when it is the only open day", () => {
    const hours = allDays().map((h) =>
      h.day === 1 ? h : day(h.day, { isClosed: true }),
    );
    // Monday 23:30 IST, only Mondays open.
    const status = getOpenNowStatus(
      hours,
      new Date("2026-01-05T18:00:00.000Z"),
    );
    expect(status.state).toBe("closed");
    expect(status.detail).toBe("Opens Mon 11:00");
  });

  it("is closed with no detail when every day is closed", () => {
    const status = getOpenNowStatus(
      allDays({ isClosed: true }),
      MONDAY_NOON_IST,
    );
    expect(status.state).toBe("closed");
    expect(status.detail).toBeNull();
  });

  it("treats opensAt equal to closesAt as never open", () => {
    const status = getOpenNowStatus(
      allDays({ opensAt: "11:00", closesAt: "11:00" }),
      MONDAY_NOON_IST,
    );
    expect(status.state).toBe("closed");
    expect(status.detail).toBeNull();
  });

  it("returns unknown when hours are not set", () => {
    expect(getOpenNowStatus(null, MONDAY_NOON_IST).state).toBe("unknown");
    expect(getOpenNowStatus(undefined, MONDAY_NOON_IST).label).toBe(
      "Hours not set",
    );
    expect(getOpenNowStatus([], MONDAY_NOON_IST).state).toBe("unknown");
  });

  it("uses IST, not the server timezone, for the weekday", () => {
    // 19:00 UTC Sunday = 00:30 IST Monday. Monday opens at 00:00.
    const hours = allDays().map((h) =>
      h.day === 1 ? day(1, { opensAt: "00:00", closesAt: "06:00" }) : h,
    );
    const status = getOpenNowStatus(
      hours,
      new Date("2026-01-04T19:00:00.000Z"),
    );
    expect(status.state).toBe("open");
    expect(status.detail).toBe("Closes 06:00");
  });
});
