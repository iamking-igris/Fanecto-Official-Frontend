/**
 * Platform settings form mapping, validation and confirm-dialog diffs.
 * The page renders generically from `schema`; missing values become empty/0.
 */

export type SettingType = "percent" | "number" | "money" | "boolean" | "text";

export type SettingSchemaField = {
  key: string;
  label: string;
  type: SettingType;
  min: number | null;
  max: number | null;
  help: string;
  group: string;
};

export type SettingsActor = { id: string; name: string } | null;

export type AdminSettingsPayload = {
  settings: Record<string, Record<string, unknown>>;
  schema: SettingSchemaField[];
  updatedAt: string | null;
  updatedBy: SettingsActor;
};

export type SettingsFormField = SettingSchemaField & {
  value: string | number | boolean;
};

export type SettingsFormGroup = {
  group: string;
  fields: SettingsFormField[];
};

export type SettingChange = {
  key: string;
  label: string;
  before: unknown;
  after: unknown;
};

export type SettingsHistoryEntry = {
  id: string;
  changedAt: string;
  actor: SettingsActor;
  reason: string;
  changes: SettingChange[];
};

const RISKY_KEYS = new Set([
  "platform.maintenance_mode",
  "platform.signups_enabled",
  "platform.seeker_signups_enabled",
  "fees.platform_fee_pct",
  "fees.inspector_fee_pct",
  "fees.agent_commission_min_pct",
  "fees.agent_commission_max_pct",
]);

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function asText(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return "";
}

function asNullableNumber(value: unknown): number | null {
  if (value == null || value === "") return null;
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : null;
}

function asType(value: unknown): SettingType {
  const raw = asText(value).toLowerCase();
  if (raw === "percent" || raw === "number" || raw === "money" || raw === "boolean" || raw === "text") {
    return raw;
  }
  return "text";
}

function mapActor(value: unknown): SettingsActor {
  const row = asRecord(value);
  const id = asText(row.id);
  const name = asText(row.name);
  if (!id && !name) return null;
  return { id, name: name || "Admin" };
}

export function mapSettingSchema(raw: unknown): SettingSchemaField[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      const row = asRecord(item);
      const key = asText(row.key);
      if (!key) return null;
      return {
        key,
        label: asText(row.label) || key,
        type: asType(row.type),
        min: asNullableNumber(row.min),
        max: asNullableNumber(row.max),
        help: asText(row.help),
        group: asText(row.group) || "Platform",
      } satisfies SettingSchemaField;
    })
    .filter((item): item is SettingSchemaField => item != null);
}

export function mapAdminSettings(raw: unknown): AdminSettingsPayload {
  const row = asRecord(raw);
  const settingsRaw = asRecord(row.settings);
  const settings: Record<string, Record<string, unknown>> = {};
  for (const [group, value] of Object.entries(settingsRaw)) {
    settings[group] = asRecord(value);
  }
  return {
    settings,
    schema: mapSettingSchema(row.schema),
    updatedAt: asText(row.updated_at ?? row.updatedAt) || null,
    updatedBy: mapActor(row.updated_by ?? row.updatedBy),
  };
}

export function readSettingValue(
  settings: Record<string, Record<string, unknown>>,
  key: string,
): unknown {
  const [group, field] = key.split(".");
  if (!group || !field) return undefined;
  return settings[group]?.[field];
}

function defaultForType(type: SettingType): string | number | boolean {
  if (type === "boolean") return false;
  if (type === "text") return "";
  return 0;
}

export function coerceSettingValue(type: SettingType, value: unknown): string | number | boolean {
  if (type === "boolean") {
    if (value === true || value === 1 || value === "true" || value === "1") return true;
    if (value === false || value === 0 || value === "false" || value === "0") return false;
    return false;
  }
  if (type === "text") return typeof value === "string" ? value : value == null ? "" : String(value);
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}

export function schemaToForm(
  schema: SettingSchemaField[],
  settings: Record<string, Record<string, unknown>>,
): SettingsFormGroup[] {
  const groups = new Map<string, SettingsFormField[]>();
  for (const field of schema) {
    const raw = readSettingValue(settings, field.key);
    const value = raw === undefined ? defaultForType(field.type) : coerceSettingValue(field.type, raw);
    const list = groups.get(field.group) ?? [];
    list.push({ ...field, value });
    groups.set(field.group, list);
  }
  return [...groups.entries()].map(([group, fields]) => ({ group, fields }));
}

export function valuesFromForm(groups: SettingsFormGroup[]): Record<string, string | number | boolean> {
  const values: Record<string, string | number | boolean> = {};
  for (const group of groups) {
    for (const field of group.fields) values[field.key] = field.value;
  }
  return values;
}

export function validateSetting(
  field: Pick<SettingSchemaField, "label" | "type" | "min" | "max">,
  value: unknown,
): string | null {
  if (field.type === "boolean") return null;
  if (field.type === "text") return null;
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return `${field.label} must be a number.`;
  if (field.min != null && n < field.min) return `${field.label} must be at least ${field.min}.`;
  if (field.max != null && n > field.max) return `${field.label} must be at most ${field.max}.`;
  return null;
}

export function validateSettingsForm(
  schema: SettingSchemaField[],
  values: Record<string, unknown>,
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const field of schema) {
    const message = validateSetting(field, values[field.key]);
    if (message) errors[field.key] = message;
  }
  const min = Number(values["fees.agent_commission_min_pct"]);
  const max = Number(values["fees.agent_commission_max_pct"]);
  if (Number.isFinite(min) && Number.isFinite(max) && min > max) {
    errors["fees.agent_commission_min_pct"] = "Minimum commission cannot exceed the maximum.";
  }
  return errors;
}

function sameValue(a: unknown, b: unknown): boolean {
  if (typeof a === "boolean" || typeof b === "boolean") return Boolean(a) === Boolean(b);
  if (typeof a === "number" || typeof b === "number") return Number(a) === Number(b);
  return String(a ?? "") === String(b ?? "");
}

export function diffSettings(
  schema: SettingSchemaField[],
  before: Record<string, unknown>,
  after: Record<string, unknown>,
): SettingChange[] {
  const changes: SettingChange[] = [];
  for (const field of schema) {
    if (!sameValue(before[field.key], after[field.key])) {
      changes.push({
        key: field.key,
        label: field.label,
        before: before[field.key],
        after: after[field.key],
      });
    }
  }
  return changes;
}

export function isRiskySettingChange(changes: SettingChange[]): boolean {
  return changes.some((change) => RISKY_KEYS.has(change.key) || change.key.startsWith("fees."));
}

export function nestSettingsPatch(
  values: Record<string, unknown>,
  keys: string[],
): Record<string, Record<string, unknown>> {
  const nested: Record<string, Record<string, unknown>> = {};
  for (const key of keys) {
    const [group, field] = key.split(".");
    if (!group || !field) continue;
    nested[group] = nested[group] ?? {};
    nested[group][field] = values[key];
  }
  return nested;
}

export function buildSettingsPatch(
  schema: SettingSchemaField[],
  before: Record<string, unknown>,
  after: Record<string, unknown>,
  reason: string,
): Record<string, unknown> {
  const changes = diffSettings(schema, before, after);
  return {
    ...nestSettingsPatch(
      after,
      changes.map((change) => change.key),
    ),
    reason: reason.trim(),
  };
}

export function formatSettingDisplay(type: SettingType, value: unknown): string {
  if (type === "boolean") return value === true || value === "true" ? "On" : "Off";
  if (type === "percent") return `${Number(value) || 0}%`;
  if (type === "money") return `₦${Math.round(Number(value) || 0).toLocaleString("en-NG")}`;
  if (value == null || value === "") return "—";
  return String(value);
}

export function mapSettingsHistory(raw: unknown): SettingsHistoryEntry[] {
  const list = Array.isArray(raw)
    ? raw
    : Array.isArray(asRecord(raw).items)
      ? (asRecord(raw).items as unknown[])
      : [];
  return list.map((item, index) => {
    const row = asRecord(item);
    const changesRaw = Array.isArray(row.changes) ? row.changes : [];
    return {
      id: asText(row.id) || `history-${index}`,
      changedAt: asText(row.changed_at ?? row.changedAt),
      actor: mapActor(row.actor),
      reason: asText(row.reason),
      changes: changesRaw.map((change) => {
        const entry = asRecord(change);
        return {
          key: asText(entry.key),
          label: asText(entry.label) || asText(entry.key),
          before: entry.before,
          after: entry.after,
        };
      }),
    };
  });
}
