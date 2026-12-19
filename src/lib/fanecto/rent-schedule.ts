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
export function rentExpiry(start: string, months: number) {
  if (!start) return "";
  const [y, m, d] = start.split("-").map(Number);
  const last = new Date(Date.UTC(y, m + months, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + months, Math.min(d, last)))
    .toISOString()
    .slice(0, 10);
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
