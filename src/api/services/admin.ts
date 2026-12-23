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

export type AdminRecord = {
  id: string;
  date: string;
  fields: Record<string, string | number | boolean | null>;
  actions: string[];
};
export function records(
  kind: string,
  page: number,
  q: string,
  role = "",
  status = "",
) {
  return api.get<{ items: AdminRecord[]; total: number }>(
    "/api/v1/admin/operations/" + kind,
    { query: { page, q, role, status } },
  );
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
