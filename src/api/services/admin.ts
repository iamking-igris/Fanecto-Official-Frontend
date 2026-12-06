/**
 * Admin service — the ONLY module that talks to `/api/v1/admin/*`.
 *
 * Contract: `src/api/contracts.ts` (admin.users.list / suspend / unsuspend /
 * verification.set / inspector.activate are `agreed`; reports.resolve,
 * reviews.hide, auditLogs, payouts.advance are NOT — see notes there).
 *
 * Every response is the backend's `UserPublic`, mapped through the shared
 * `toFanectoUser` so admin views see exactly what the server stores.
 */

import { api } from "../client.ts";
import { toFanectoUser, type UserPublicDto } from "./auth.ts";
import type { User, VerificationStatus } from "@/lib/fanecto/types";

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
    .post<UserPublicDto>(`/api/v1/admin/users/${encodeURIComponent(userId)}/status`, {
      status,
      ...(reason ? { reason } : {}),
    })
    .then(toFanectoUser);
}

/** POST /api/v1/admin/users/{id}/verification — set verification_status. */
export function setVerificationStatus(
  userId: string,
  verification_status: VerificationStatus,
): Promise<User> {
  return api
    .post<UserPublicDto>(`/api/v1/admin/users/${encodeURIComponent(userId)}/verification`, {
      verification_status,
    })
    .then(toFanectoUser);
}

/** POST /api/v1/admin/inspectors/{id}/activate — allow an inspector to work. */
export function activateInspector(userId: string): Promise<User> {
  return api
    .post<UserPublicDto>(`/api/v1/admin/inspectors/${encodeURIComponent(userId)}/activate`)
    .then(toFanectoUser);
}
