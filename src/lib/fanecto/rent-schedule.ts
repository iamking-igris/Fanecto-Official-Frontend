/**
 * Provisional rent countdown thresholds — awaiting owner approval.
 * RENT_COUNTDOWN_THRESHOLDS = { yellowDays: 14, redDays: 3 }
 */
export const RENT_COUNTDOWN_THRESHOLDS = {
  yellowDays: 14,
  redDays: 3,
} as const;

export function daysUntil(dueIso: string, now = Date.now()): number {
  const due = new Date(dueIso);
  // Use date-only comparison in local timezone
  const dueDay = Date.UTC(due.getFullYear(), due.getMonth(), due.getDate());
  const n = new Date(now);
  const nowDay = Date.UTC(n.getFullYear(), n.getMonth(), n.getDate());
  return Math.round((dueDay - nowDay) / (24 * 60 * 60 * 1000));
}

export function countdownLabel(days: number): {
  text: string;
  tone: "green" | "yellow" | "red";
} {
  const { yellowDays, redDays } = RENT_COUNTDOWN_THRESHOLDS;
  if (days > yellowDays) return { text: `Due in ${days} days`, tone: "green" };
  if (days > redDays) return { text: `Due in ${days} days`, tone: "yellow" };
  if (days > 0)
    return { text: `Due in ${days} day${days === 1 ? "" : "s"}`, tone: "red" };
  if (days === 0) return { text: "Due today", tone: "red" };
  return {
    text: `Overdue by ${Math.abs(days)} day${Math.abs(days) === 1 ? "" : "s"}`,
    tone: "red",
  };
}

// Rental dates are Lagos calendar days. Expiry is the first day of the next term.
export function rentDay(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}
export const MAX_RENT_MONTHS = 120;

function validRentDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === value;
}

export function rentExpiry(start: string, months: number) {
  if (!validRentDate(start) || !Number.isInteger(months) || months < 0 || months > MAX_RENT_MONTHS) return "";
  const [y, m, d] = start.split("-").map(Number);
  const last = new Date(Date.UTC(y, m + months, 0)).getUTCDate();
  const expiry = new Date(Date.UTC(y, m - 1 + months, Math.min(d, last))).toISOString();
  return expiry.startsWith("+") ? "" : expiry.slice(0, 10);
}

export function addRentDays(start: string, days: number) {
  if (!validRentDate(start) || !Number.isInteger(days)) return "";
  const result = new Date(Date.parse(start) + days * 86_400_000).toISOString();
  return result.startsWith("+") ? "" : result.slice(0, 10);
}

/** Full calendar months and remaining days. Never display rounded-up storage months. */
export function rentTermParts(start: string, expiry: string) {
  if (!validRentDate(start) || !validRentDate(expiry) || expiry <= start) return null;
  const [y, m] = start.split("-").map(Number);
  const [ey, em] = expiry.split("-").map(Number);
  let months = (ey - y) * 12 + em - m;
  if (months > MAX_RENT_MONTHS) return null;
  if (rentExpiry(start, months) > expiry) months--;
  const anchor = rentExpiry(start, months);
  if (!anchor) return null;
  return { months, days: (Date.parse(expiry) - Date.parse(anchor)) / 86_400_000 };
}

export function rentTermLabel(start: string, expiry: string) {
  const parts = rentTermParts(start, expiry);
  if (!parts) return "";
  const units = [
    [Math.floor(parts.months / 12), "year"],
    [parts.months % 12, "month"],
    [parts.days, "day"],
  ] as const;
  return units.filter(([n]) => n > 0).map(([n, unit]) => `${n} ${unit}${n === 1 ? "" : "s"}`).join(" ");
}

/** Carry an irregular term into a renewal without rounding away remaining days. */
export function nextRentExpiry(start: string, expiry: string) {
  const parts = rentTermParts(start, expiry);
  return parts ? addRentDays(rentExpiry(expiry, parts.months), parts.days) : "";
}

export function termProgress(start: string, expiry: string, today = rentDay()) {
  const day = 86400000;
  const duration = (Date.parse(expiry) - Date.parse(start)) / day;
  const remaining = (Date.parse(expiry) - Date.parse(today)) / day;
  return {
    duration,
    remaining,
    untilStart: remaining - duration,
    percent: Math.max(0, Math.min(100, (remaining / duration) * 100)),
  };
}
