/**
 * Admin service — the ONLY module that talks to `/api/v1/admin/*`.
 *
 * Contract: `src/api/contracts.ts` (admin.users.list / suspend / unsuspend /
 * verification.set / inspector.activate / auditLogs are `agreed`;
 * reports.resolve, reviews.hide, payouts.advance are NOT — see notes there).
 *
 * Every response is the backend's `UserPublic`, mapped through the shared
 * `toFanectoUser` so admin views see exactly what the server stores.
 */

import { api } from "../client.ts";
import { toFanectoUser, type UserPublicDto } from "./auth.ts";
import type { AuditLog, User, VerificationStatus } from "@/lib/fanecto/types";

export type { UserPublicDto };

/** GET /api/v1/admin/users — full user list, newest first (admin only). */
export function listUsers(): Promise<User[]> {
  return api
    .get<UserPublicDto[]>("/api/v1/admin/users")
    .then((rows) => rows.map(toFanectoUser));
}

/** POST /api/v1/admin/users/{id}/status — active | suspended | restricted. */
export function setUserStatus(
  userId: string,
  status: "active" | "suspended" | "restricted",
  reason?: string,
): Promise<User> {
  return api
    .post<UserPublicDto>(
      `/api/v1/admin/users/${encodeURIComponent(userId)}/status`,
      {
        status,
        ...(reason ? { reason } : {}),
      },
    )
    .then(toFanectoUser);
}

/** POST /api/v1/admin/users/{id}/verification — set verification_status. */
export function setVerificationStatus(
  userId: string,
  verification_status: VerificationStatus,
): Promise<User> {
  return api
    .post<UserPublicDto>(
      `/api/v1/admin/users/${encodeURIComponent(userId)}/verification`,
      {
        verification_status,
      },
    )
    .then(toFanectoUser);
}

/** POST /api/v1/admin/inspectors/{id}/activate — allow an inspector to work. */
export function activateInspector(userId: string): Promise<User> {
  return api
    .post<UserPublicDto>(
      `/api/v1/admin/inspectors/${encodeURIComponent(userId)}/activate`,
    )
    .then(toFanectoUser);
}

/** GET /api/v1/admin/audit-logs item. `target` is the affected user id today. */
export interface AuditLogDto {
  id: string;
  actor_id: string | null;
  action: string;
  target: string;
  reason: string | null;
  created_at: string;
  title?: string | null;
  subtitle?: string | null;
  display?: unknown;
}

/** Backend audit row → frontend `AuditLog`. */
export function toAuditLog(dto: AuditLogDto): AuditLog {
  const reason = typeof dto.reason === "string" ? dto.reason.trim() : "";
  return {
    id: dto.id,
    actorId: dto.actor_id ?? "",
    action: dto.action,
    target: dto.target?.trim() || "—",
    ...(reason ? { reason } : {}),
    createdAt: dto.created_at,
  };
}

/** GET /api/v1/admin/audit-logs — newest server-written events (admin only). */
export function listAuditLogs(limit = 100): Promise<AuditLog[]> {
  return api
    .get<AuditLogDto[]>("/api/v1/admin/audit-logs", { query: { limit } })
    .then((rows) => {
      if (!Array.isArray(rows)) {
        throw new Error("Audit log response was not a list.");
      }
      return rows.map((row) => toAuditLog(row));
    });
}

export type AdminFieldValue = string | number | boolean | null;

export type AdminUserCard = {
  id: string;
  name: string;
  email: string | null;
  role: string | null;
  avatar_url: string | null;
};

export type AdminPropertyCard = {
  id: string;
  title: string;
  area: string | null;
  location: string | null;
  status: string | null;
};

export type AdminInspectionCard = {
  id: string;
  property_title: string | null;
  scheduled_at: string | null;
  status: string | null;
};

export type AdminPaymentCard = {
  id: string;
  amount: number | null;
  kind: string | null;
  status: string | null;
};

export type AdminRoommateListingCard = {
  id: string;
  title: string;
  location: string | null;
  status: string | null;
};

export type AdminTargetCard = {
  kind: string;
  id: string | null;
  label: string;
  user?: AdminUserCard | null;
  property?: AdminPropertyCard | null;
  inspection?: AdminInspectionCard | null;
  payment?: AdminPaymentCard | null;
  value?: string | null;
};

export type AdminDisplay = {
  user?: AdminUserCard | null;
  author?: AdminUserCard | null;
  reviewer?: AdminUserCard | null;
  target?: AdminUserCard | AdminTargetCard | null;
  property?: AdminPropertyCard | null;
  owner?: AdminUserCard | null;
  agent?: AdminUserCard | null;
  landlord?: AdminUserCard | null;
  inspector?: AdminUserCard | null;
  seeker?: AdminUserCard | null;
  payer?: AdminUserCard | null;
  from_user?: AdminUserCard | null;
  to_user?: AdminUserCard | null;
  creator?: AdminUserCard | null;
  actor?: AdminUserCard | null;
  inspection?: AdminInspectionCard | null;
  payment?: AdminPaymentCard | null;
  roommate_listing?: AdminRoommateListingCard | null;
  participants?: AdminUserCard[];
  rating?: number | null;
  comment?: string | null;
  hidden?: boolean | null;
  created_at?: string | null;
  target_role?: string | null;
};

export type AdminRecord = {
  id: string;
  date: string;
  fields: Record<string, AdminFieldValue>;
  actions: string[];
  title: string;
  subtitle: string;
  display: AdminDisplay;
};

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asText(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return "";
}

function asNullableText(value: unknown): string | null {
  const text = asText(value);
  return text ? text : null;
}

function asNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) {
    return Number(value);
  }
  return null;
}

function asBoolean(value: unknown): boolean | null {
  if (typeof value === "boolean") return value;
  if (value === 1 || value === "1" || value === "true") return true;
  if (value === 0 || value === "0" || value === "false") return false;
  return null;
}

function looksLikeUuid(value: string): boolean {
  return UUID_RE.test(value.trim());
}

function humanLabel(value: unknown, fallback = ""): string {
  const text = asText(value);
  if (!text || looksLikeUuid(text)) return fallback;
  return text;
}

/** Parse a resolved user card. Missing or malformed payloads become null. */
export function mapAdminUserCard(value: unknown): AdminUserCard | null {
  const row = asRecord(value);
  if (!row) return null;
  const id = asText(row.id);
  const name = humanLabel(row.name) || humanLabel(row.email) || "";
  if (!id && !name) return null;
  return {
    id,
    name: name || "Unknown user",
    email: asNullableText(row.email),
    role: asNullableText(row.role),
    avatar_url: asNullableText(row.avatar_url),
  };
}

/** Parse a resolved property card. Missing or malformed payloads become null. */
export function mapAdminPropertyCard(value: unknown): AdminPropertyCard | null {
  const row = asRecord(value);
  if (!row) return null;
  const id = asText(row.id);
  const title = humanLabel(row.title);
  if (!id && !title) return null;
  return {
    id,
    title: title || "Unknown property",
    area: asNullableText(row.area),
    location: asNullableText(row.location),
    status: asNullableText(row.status),
  };
}

export function mapAdminInspectionCard(
  value: unknown,
): AdminInspectionCard | null {
  const row = asRecord(value);
  if (!row) return null;
  const id = asText(row.id);
  if (!id && !asText(row.property_title) && !asText(row.status)) return null;
  return {
    id,
    property_title: humanLabel(row.property_title) || null,
    scheduled_at: asNullableText(row.scheduled_at),
    status: asNullableText(row.status),
  };
}

export function mapAdminPaymentCard(value: unknown): AdminPaymentCard | null {
  const row = asRecord(value);
  if (!row) return null;
  const id = asText(row.id);
  const amount = asNumber(row.amount);
  if (!id && amount == null && !asText(row.kind) && !asText(row.status)) {
    return null;
  }
  return {
    id,
    amount,
    kind: asNullableText(row.kind),
    status: asNullableText(row.status),
  };
}

export function mapAdminRoommateListingCard(
  value: unknown,
): AdminRoommateListingCard | null {
  const row = asRecord(value);
  if (!row) return null;
  const id = asText(row.id);
  const title = humanLabel(row.title);
  if (!id && !title) return null;
  return {
    id,
    title: title || "Roommate listing",
    location: asNullableText(row.location),
    status: asNullableText(row.status),
  };
}

function mapAdminTarget(value: unknown): AdminUserCard | AdminTargetCard | null {
  const row = asRecord(value);
  if (!row) return null;
  if ("label" in row || "kind" in row) {
    const user = mapAdminUserCard(row.user);
    const property = mapAdminPropertyCard(row.property);
    const inspection = mapAdminInspectionCard(row.inspection);
    const payment = mapAdminPaymentCard(row.payment);
    const label =
      humanLabel(row.label) ||
      user?.name ||
      property?.title ||
      inspection?.property_title ||
      "Related record";
    return {
      kind: asText(row.kind) || "record",
      id: asNullableText(row.id),
      label,
      ...(user ? { user } : {}),
      ...(property ? { property } : {}),
      ...(inspection ? { inspection } : {}),
      ...(payment ? { payment } : {}),
      value: humanLabel(row.value) || null,
    };
  }
  return mapAdminUserCard(row);
}

function mapFields(value: unknown): Record<string, AdminFieldValue> {
  const row = asRecord(value);
  if (!row) return {};
  const fields: Record<string, AdminFieldValue> = {};
  for (const [key, raw] of Object.entries(row)) {
    if (
      raw == null ||
      typeof raw === "string" ||
      typeof raw === "number" ||
      typeof raw === "boolean"
    ) {
      fields[key] = raw ?? null;
    }
  }
  return fields;
}

/** Parse the additive `display` object. Unknown keys are ignored. */
export function mapAdminDisplay(value: unknown): AdminDisplay {
  const row = asRecord(value);
  if (!row) return {};
  const participants = Array.isArray(row.participants)
    ? row.participants
        .map((item) => mapAdminUserCard(item))
        .filter((item): item is AdminUserCard => item != null)
    : undefined;
  return {
    user: mapAdminUserCard(row.user),
    author: mapAdminUserCard(row.author),
    reviewer: mapAdminUserCard(row.reviewer),
    target: mapAdminTarget(row.target),
    property: mapAdminPropertyCard(row.property),
    owner: mapAdminUserCard(row.owner),
    agent: mapAdminUserCard(row.agent),
    landlord: mapAdminUserCard(row.landlord),
    inspector: mapAdminUserCard(row.inspector),
    seeker: mapAdminUserCard(row.seeker),
    payer: mapAdminUserCard(row.payer),
    from_user: mapAdminUserCard(row.from_user),
    to_user: mapAdminUserCard(row.to_user),
    creator: mapAdminUserCard(row.creator),
    actor: mapAdminUserCard(row.actor),
    inspection: mapAdminInspectionCard(row.inspection),
    payment: mapAdminPaymentCard(row.payment),
    roommate_listing: mapAdminRoommateListingCard(row.roommate_listing),
    ...(participants ? { participants } : {}),
    rating: asNumber(row.rating),
    comment: asNullableText(row.comment),
    hidden: asBoolean(row.hidden),
    created_at: asNullableText(row.created_at),
    target_role: asNullableText(row.target_role),
  };
}

function fallbackTitle(
  fields: Record<string, AdminFieldValue>,
  display: AdminDisplay,
): string {
  return (
    humanLabel(fields.display_name) ||
    humanLabel(fields.title) ||
    humanLabel(fields.subject) ||
    display.user?.name ||
    display.property?.title ||
    display.roommate_listing?.title ||
    humanLabel(fields.comment) ||
    humanLabel(fields.action) ||
    "Record"
  );
}

/**
 * Map one operations-queue row. `title`, `subtitle`, and `display` are optional
 * so older backends keep working; missing values never throw.
 */
export function mapAdminRecord(raw: unknown): AdminRecord {
  const row = asRecord(raw) ?? {};
  const fields = mapFields(row.fields);
  const display = mapAdminDisplay(row.display);
  const title = humanLabel(row.title) || fallbackTitle(fields, display);
  const subtitle = humanLabel(row.subtitle);
  const actions = Array.isArray(row.actions)
    ? row.actions.filter((item): item is string => typeof item === "string")
    : [];
  return {
    id: asText(row.id),
    date: asText(row.date) || asText(row.created_at),
    fields,
    actions,
    title,
    subtitle,
    display,
  };
}

export function mapAdminQueue(raw: unknown): {
  items: AdminRecord[];
  total: number;
} {
  const row = asRecord(raw) ?? {};
  const items = Array.isArray(row.items) ? row.items.map(mapAdminRecord) : [];
  const total =
    typeof row.total === "number" && Number.isFinite(row.total)
      ? row.total
      : items.length;
  return { items, total };
}

export function records(
  kind: string,
  page: number,
  q: string,
  role = "",
  status = "",
) {
  return api
    .get<unknown>("/api/v1/admin/operations/" + kind, {
      query: { page, q, role, status },
    })
    .then(mapAdminQueue);
}
export function decide(
  kind: string,
  id: string,
  action: string,
  reason: string,
) {
  return api.post<{ action: string }>(
    "/api/v1/admin/operations/" + kind + "/" + encodeURIComponent(id),
    { action, reason },
  );
}
export function diagnostic(service: string) {
  return api.post<{ result: string; ms: number; at: string }>(
    "/api/v1/admin/diagnostics/" + service,
    {},
  );
}
export function platformStats() {
  return api.get<{
    users: number;
    properties: number;
    inspections: number;
    payments: number;
  }>("/api/v1/admin/stats");
}

export type Metrics = {
  roles: Record<string, number>;
  verification: Record<string, number>;
  listings: Record<string, number>;
  inspections: Record<string, number>;
  support: Record<string, number>;
  payments: Record<string, number>;
  refunds: Record<string, number>;
  revenue: {
    provider: string;
    status: string;
    count: number;
    amount: number;
    fee: number;
  }[];
};
export const metrics = () => api.get<Metrics>("/api/v1/admin/metrics");
export const configuration = () =>
  api.get<Record<string, string | number | boolean>>(
    "/api/v1/admin/configuration",
  );
export const announce = (title: string, message: string, audience: string) =>
  api.post<{ recipients: number }>("/api/v1/admin/announcements", {
    title,
    message,
    audience,
    confirmed: true,
  });
export const identityDocument = (id: string) =>
  api.post<{ url: string }>(
    "/api/v1/admin/identity/" + encodeURIComponent(id) + "/document",
    {},
  );
