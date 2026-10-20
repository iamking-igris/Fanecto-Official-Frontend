import type {
  AvailabilityTimeSlot,
  DayAvailability,
  DayKey,
  InspectorAvailabilityConfig,
  InspectorAvailabilityStatus,
  User,
} from "./types";

export const DAY_KEYS: DayKey[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
export const DAY_LABELS: Record<DayKey, string> = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
};
export const DAY_SHORT: Record<DayKey, string> = {
  mon: "Mon",
  tue: "Tue",
  wed: "Wed",
  thu: "Thu",
  fri: "Fri",
  sat: "Sat",
  sun: "Sun",
};

export function emptyDay(): DayAvailability {
  return { mode: "unconfigured", slots: [] };
}

export function emptyWeek(): Record<DayKey, DayAvailability> {
  return {
    mon: emptyDay(),
    tue: emptyDay(),
    wed: emptyDay(),
    thu: emptyDay(),
    fri: emptyDay(),
    sat: emptyDay(),
    sun: emptyDay(),
  };
}

export function emptyAvailabilityConfig(serviceAreas: string[] = []): InspectorAvailabilityConfig {
  return {
    status: "not_configured",
    week: emptyWeek(),
    serviceAreas: [...serviceAreas],
  };
}

/** Resolve config: structured availability, or migrate legacy serviceAreas only. */
export function resolveAvailability(user: User | null | undefined): InspectorAvailabilityConfig {
  if (!user) return emptyAvailabilityConfig();
  if (user.availability) {
    const week = { ...emptyWeek(), ...user.availability.week };
    for (const k of DAY_KEYS) {
      if (!week[k]) week[k] = emptyDay();
      if (!week[k].slots) week[k] = { ...week[k], slots: [] };
    }
    return {
      status: user.availability.status ?? "not_configured",
      week,
      serviceAreas: user.availability.serviceAreas?.length
        ? [...user.availability.serviceAreas]
        : [...(user.serviceAreas ?? [])],
      updatedAt: user.availability.updatedAt,
    };
  }
  // Legacy: only top-level serviceAreas — schedule still blank
  return emptyAvailabilityConfig(user.serviceAreas ?? []);
}

export function toMinutes(hhmm: string): number | null {
  const m = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(hhmm.trim());
  if (!m) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}

export function formatSlot(s: AvailabilityTimeSlot): string {
  return `${s.start} – ${s.end}`;
}

export function slotsOverlap(a: AvailabilityTimeSlot, b: AvailabilityTimeSlot): boolean {
  const as = toMinutes(a.start);
  const ae = toMinutes(a.end);
  const bs = toMinutes(b.start);
  const be = toMinutes(b.end);
  if (as == null || ae == null || bs == null || be == null) return false;
  return as < be && bs < ae;
}

export function validateSlot(
  start: string,
  end: string,
  existing: AvailabilityTimeSlot[],
  editingId?: string,
): { ok: true } | { ok: false; error: string } {
  if (!start.trim() || !end.trim()) {
    return { ok: false, error: "Enter both start and end times." };
  }
  const s = toMinutes(start);
  const e = toMinutes(end);
  if (s == null || e == null) {
    return { ok: false, error: "Use a valid time (24-hour HH:mm)." };
  }
  if (e <= s) {
    return { ok: false, error: "End time must be later than start time on the same day." };
  }
  const candidate: AvailabilityTimeSlot = { id: editingId ?? "new", start, end };
  for (const slot of existing) {
    if (editingId && slot.id === editingId) continue;
    if (slot.start === start && slot.end === end) {
      return { ok: false, error: "This time slot already exists." };
    }
    if (slotsOverlap(candidate, slot)) {
      return { ok: false, error: "This time overlaps another slot on the same day." };
    }
  }
  return { ok: true };
}

export function countConfiguredDays(week: Record<DayKey, DayAvailability>): number {
  return DAY_KEYS.filter((k) => week[k]?.mode === "available" && (week[k].slots?.length ?? 0) > 0).length;
}

export function countSlots(week: Record<DayKey, DayAvailability>): number {
  return DAY_KEYS.reduce((n, k) => n + (week[k]?.slots?.length ?? 0), 0);
}

export function hasUsableSchedule(week: Record<DayKey, DayAvailability>): boolean {
  return countConfiguredDays(week) > 0;
}

export function canOpenAvailability(cfg: InspectorAvailabilityConfig): {
  ok: boolean;
  missing: string[];
} {
  const missing: string[] = [];
  if (!hasUsableSchedule(cfg.week)) missing.push("at least one working day with hours");
  if (!cfg.serviceAreas.length) missing.push("at least one service area");
  return { ok: missing.length === 0, missing };
}

export function deriveDisplayStatus(cfg: InspectorAvailabilityConfig): InspectorAvailabilityStatus {
  if (cfg.status === "open") {
    const gate = canOpenAvailability(cfg);
    return gate.ok ? "open" : "not_configured";
  }
  if (cfg.status === "paused") return "paused";
  return "not_configured";
}

export function normalizeAreaName(name: string): string {
  return name.trim().replace(/\s+/g, " ");
}

export function isDuplicateArea(name: string, areas: string[]): boolean {
  const n = normalizeAreaName(name).toLowerCase();
  return areas.some((a) => a.toLowerCase() === n);
}
