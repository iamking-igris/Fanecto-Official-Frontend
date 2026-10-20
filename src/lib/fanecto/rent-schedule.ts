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

export function countdownLabel(days: number): { text: string; tone: "green" | "yellow" | "red" } {
  const { yellowDays, redDays } = RENT_COUNTDOWN_THRESHOLDS;
  if (days > yellowDays) return { text: `Due in ${days} days`, tone: "green" };
  if (days > redDays) return { text: `Due in ${days} days`, tone: "yellow" };
  if (days > 0) return { text: `Due in ${days} day${days === 1 ? "" : "s"}`, tone: "red" };
  if (days === 0) return { text: "Due today", tone: "red" };
  return { text: `Overdue by ${Math.abs(days)} day${Math.abs(days) === 1 ? "" : "s"}`, tone: "red" };
}
