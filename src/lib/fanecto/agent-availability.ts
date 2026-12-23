export const AGENT_DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
export type AgentDayLabel = (typeof AGENT_DAY_LABELS)[number];

export type AgentAvailabilityStatus = "open" | "paused" | "not_configured";

export interface AgentAvailabilityDay {
  day: string;
  enabled: boolean;
  slots: unknown[];
  notes: string;
}

export interface AgentAvailabilityDto {
  status: AgentAvailabilityStatus;
  accepting_enquiries: boolean;
  on: boolean;
  days: AgentAvailabilityDay[];
  day_toggles: Record<AgentDayLabel, boolean>;
  notes: string;
  service_areas: string[];
  updated_at: string | null;
}

export interface AgentAvailabilityForm {
  on: boolean;
  days: Record<AgentDayLabel, boolean>;
  notes: string;
  serviceAreas: string[];
  status: AgentAvailabilityStatus;
  updatedAt: string | null;
}

const DAY_ALIASES: Record<string, AgentDayLabel> = {
  mon: "Mon",
  monday: "Mon",
  tue: "Tue",
  tues: "Tue",
  tuesday: "Tue",
  wed: "Wed",
  wednesday: "Wed",
  thu: "Thu",
  thur: "Thu",
  thurs: "Thu",
  thursday: "Thu",
  fri: "Fri",
  friday: "Fri",
  sat: "Sat",
  saturday: "Sat",
  sun: "Sun",
  sunday: "Sun",
};

export function emptyAgentDayToggles(enabled = false): Record<AgentDayLabel, boolean> {
  return {
    Mon: enabled,
    Tue: enabled,
    Wed: enabled,
    Thu: enabled,
    Fri: enabled,
    Sat: enabled,
    Sun: enabled,
  };
}

export function emptyAgentAvailabilityForm(): AgentAvailabilityForm {
  return {
    on: false,
    days: emptyAgentDayToggles(false),
    notes: "",
    serviceAreas: [],
    status: "not_configured",
    updatedAt: null,
  };
}

function asDayLabel(value: unknown): AgentDayLabel | null {
  if (typeof value !== "string") return null;
  return DAY_ALIASES[value.trim().toLowerCase()] ?? null;
}

function asBoolean(value: unknown, fallback = false): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asStringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
}

function togglesFromUnknown(raw: unknown): Record<AgentDayLabel, boolean> | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const row = raw as Record<string, unknown>;
  const next = emptyAgentDayToggles(false);
  let found = false;
  for (const [key, value] of Object.entries(row)) {
    const label = asDayLabel(key);
    if (!label) continue;
    next[label] = asBoolean(value);
    found = true;
  }
  return found ? next : null;
}

function togglesFromDays(raw: unknown): Record<AgentDayLabel, boolean> | null {
  if (!Array.isArray(raw)) return null;
  const next = emptyAgentDayToggles(false);
  let found = false;
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const row = item as Record<string, unknown>;
    const label = asDayLabel(row.day);
    if (!label) continue;
    next[label] = asBoolean(row.enabled);
    found = true;
  }
  return found ? next : null;
}

function asStatus(value: unknown, on: boolean): AgentAvailabilityStatus {
  if (value === "open" || value === "paused" || value === "not_configured") return value;
  return on ? "open" : "not_configured";
}

/** Map GET/PUT `/agents/me/availability` into the `/agent/availability` form. */
export function mapAgentAvailability(raw: unknown): AgentAvailabilityForm {
  const empty = emptyAgentAvailabilityForm();
  if (!raw || typeof raw !== "object") return empty;
  const dto = raw as Record<string, unknown>;
  const days =
    togglesFromUnknown(dto.day_toggles) ??
    togglesFromDays(dto.days) ??
    togglesFromUnknown(dto.days) ??
    empty.days;
  const on = asBoolean(dto.on, asBoolean(dto.accepting_enquiries, dto.status === "open"));
  return {
    on,
    days,
    notes: asString(dto.notes),
    serviceAreas: asStringList(dto.service_areas),
    status: asStatus(dto.status, on),
    updatedAt: typeof dto.updated_at === "string" ? dto.updated_at : null,
  };
}

export function enabledAgentDays(days: Record<string, boolean>): AgentDayLabel[] {
  return AGENT_DAY_LABELS.filter((day) => days[day] === true);
}

export function agentAvailabilitySaveError(on: boolean, days: Record<string, boolean>): string | null {
  if (on && enabledAgentDays(days).length === 0) {
    return "Turn on at least one day before accepting enquiries.";
  }
  return null;
}

export function agentAvailabilitySaveBody(form: Pick<AgentAvailabilityForm, "on" | "days" | "notes" | "serviceAreas">) {
  return {
    on: form.on,
    days: { ...emptyAgentDayToggles(false), ...form.days },
    notes: form.notes.trim(),
    service_areas: form.serviceAreas,
  };
}
