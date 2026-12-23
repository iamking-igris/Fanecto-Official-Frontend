/**
 * Notifications service — the ONLY module that talks to `/api/v1/notifications/*`.
 *
 * Contract: `src/api/contracts.ts` (notifications.list and notifications.markRead
 * are `agreed`).
 *
 * The backend never returns a `recipient_id` on purpose — notifications are
 * only ever listed for the authenticated caller, so the mapper takes the
 * session user id for display-only attribution.
 */

import { api } from "../client.ts";
import type { AppNotification } from "@/lib/fanecto/types";

export interface NotificationDto {
  id: string;
  title: string;
  body: string;
  kind: string;
  link: string | null;
  read: boolean;
  created_at: string;
}

/** Backend `NotificationOut` → frontend `AppNotification`. */
export function toAppNotification(dto: NotificationDto, recipientId: string): AppNotification {
  return {
    id: dto.id,
    recipientId,
    type: dto.kind,
    title: dto.title,
    body: dto.body,
    href: dto.link ?? undefined,
    read: dto.read,
    createdAt: dto.created_at,
  };
}

/** GET /api/v1/notifications — the caller's notifications, newest first (auth). */
export function listNotifications(): Promise<NotificationDto[]> {
  return api.get<NotificationDto[]>("/api/v1/notifications");
}

export { fetchBadgeSummary, type BadgeSummary } from "./realtime.ts";

/** POST /api/v1/notifications/{id}/read — mark one read (404 for foreign rows). */
export function markNotificationRead(id: string): Promise<NotificationDto> {
  return api.post<NotificationDto>(`/api/v1/notifications/${encodeURIComponent(id)}/read`);
}

/** POST /api/v1/notifications/read-all — mark every notification read. */
export function markAllNotificationsRead(): Promise<{ ok: boolean }> {
  return api.post<{ ok: boolean }>("/api/v1/notifications/read-all");
}
