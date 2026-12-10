import type { BusinessHoursDTO } from "@/types/settings";

export const DAY_LABELS: Record<number, string> = {
  0: "Sunday",
  1: "Monday",
  2: "Tuesday",
  3: "Wednesday",
  4: "Thursday",
  5: "Friday",
  6: "Saturday",
};

/** Display order — Monday first. */
export const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0] as const;

export const DEFAULT_BUSINESS_HOURS: BusinessHoursDTO[] = [
  0, 1, 2, 3, 4, 5, 6,
].map((day) => ({ day, isClosed: false, opensAt: "11:00", closesAt: "23:00" }));

const isDayIndex = (value: unknown): value is number =>
  typeof value === "number" &&
  Number.isInteger(value) &&
  value >= 0 &&
  value <= 6;

/**
 * Coerce the `businessHours` JSON column into DTOs for display. Malformed days
 * are dropped; a missing/unusable value yields null so callers can fall back to
 * "Hours not set" instead of guessing.
 */
export const parseBusinessHoursJson = (
  value: unknown,
): BusinessHoursDTO[] | null => {
  if (!Array.isArray(value)) {
    return null;
  }
  const parsed: BusinessHoursDTO[] = [];
  for (const raw of value) {
    if (typeof raw !== "object" || raw === null) {
      continue;
    }
    const entry = raw as Record<string, unknown>;
    if (!isDayIndex(entry.day) || typeof entry.isClosed !== "boolean") {
      continue;
    }
    if (
      typeof entry.opensAt !== "string" ||
      typeof entry.closesAt !== "string"
    ) {
      continue;
    }
    parsed.push({
      day: entry.day,
      isClosed: entry.isClosed,
      opensAt: entry.opensAt,
      closesAt: entry.closesAt,
    });
  }
  return parsed.length > 0 ? parsed : null;
};

export type OpenNowState = "open" | "closed" | "unknown";

export interface OpenNowStatus {
  readonly state: OpenNowState;
  /** "Open now" | "Closed" | "Hours not set" */
  readonly label: string;
  /** e.g. "Closes 23:00", "Opens 11:00 today", "Opens Tue 11:00"; null when none. */
  readonly detail: string | null;
}

const DAY_SHORT_LABELS = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
] as const;

const WEEKDAY_TO_DAY: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

/** "HH:MM" → minutes since midnight, or null when malformed. */
const parseTime = (value: string): number | null => {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
};

interface ParsedDay {
  readonly opensAt: string;
  readonly closesAt: string;
  readonly opensMins: number;
  readonly closesMins: number;
  /** closesAt < opensAt: the span runs past midnight. */
  readonly overnight: boolean;
}

/** A usable (non-closed, valid, non-empty) span for a day, else null. */
const usableSpan = (
  hours: readonly BusinessHoursDTO[],
  day: number,
): ParsedDay | null => {
  const entry = hours.find((h) => h.day === day);
  if (!entry || entry.isClosed) return null;
  const opensMins = parseTime(entry.opensAt);
  const closesMins = parseTime(entry.closesAt);
  // Equal open/close is a zero-length span — treated as never open.
  if (opensMins === null || closesMins === null || opensMins === closesMins) {
    return null;
  }
  return {
    opensAt: entry.opensAt,
    closesAt: entry.closesAt,
    opensMins,
    closesMins,
    overnight: closesMins < opensMins,
  };
};

/**
 * Derive open/closed status from business hours, in IST (pinned like
 * `lib/format.ts` so server and client agree). A span with closesAt <
 * opensAt runs overnight into the next day.
 */
export const getOpenNowStatus = (
  hours: readonly BusinessHoursDTO[] | null | undefined,
  now: Date = new Date(),
): OpenNowStatus => {
  if (!hours || hours.length === 0) {
    return { state: "unknown", label: "Hours not set", detail: null };
  }

  const parts = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const weekday = parts.find((p) => p.type === "weekday")?.value ?? "";
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? "0") % 24;
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? "0");
  const today = WEEKDAY_TO_DAY[weekday] ?? 0;
  const nowMins = hour * 60 + minute;

  // Still inside yesterday's overnight span?
  const yesterday = usableSpan(hours, (today + 6) % 7);
  if (yesterday?.overnight && nowMins < yesterday.closesMins) {
    return {
      state: "open",
      label: "Open now",
      detail: `Closes ${yesterday.closesAt}`,
    };
  }

  const todaySpan = usableSpan(hours, today);
  if (todaySpan) {
    const within =
      todaySpan.opensMins <= nowMins &&
      (todaySpan.overnight || nowMins < todaySpan.closesMins);
    if (within) {
      return {
        state: "open",
        label: "Open now",
        detail: `Closes ${todaySpan.closesAt}`,
      };
    }
    if (nowMins < todaySpan.opensMins) {
      return {
        state: "closed",
        label: "Closed",
        detail: `Opens ${todaySpan.opensAt} today`,
      };
    }
  }

  // Next usable day within the week (today again = same weekday next week).
  for (let offset = 1; offset <= 7; offset += 1) {
    const day = (today + offset) % 7;
    const span = usableSpan(hours, day);
    if (span) {
      return {
        state: "closed",
        label: "Closed",
        detail: `Opens ${DAY_SHORT_LABELS[day]} ${span.opensAt}`,
      };
    }
  }

  return { state: "closed", label: "Closed", detail: null };
};
