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

export interface PushPreferences {
  messages: boolean;
  activity: boolean;
  announcements: boolean;
}
export interface PushDevice extends PushPreferences {
  id: string;
}
export interface PushConfig {
  available: boolean;
  public_key: string | null;
  device: PushDevice | null;
}
export function getPushConfig(deviceId?: string): Promise<PushConfig> {
  return api.get<PushConfig>("/api/v1/notifications/push/config", { query: { device_id: deviceId } });
}
export function subscribePush(endpoint: string, keys: { p256dh: string; auth: string }, preferences: PushPreferences): Promise<PushDevice> {
  return api.post<PushDevice>("/api/v1/notifications/push/subscribe", { endpoint, keys, ...preferences });
}
export function updatePushPreferences(id: string, preferences: PushPreferences): Promise<PushDevice> {
  return api.patch<PushDevice>(`/api/v1/notifications/push/subscriptions/${encodeURIComponent(id)}`, preferences);
}
export function unsubscribePush(id: string): Promise<{ ok: boolean }> {
  return api.delete<{ ok: boolean }>(`/api/v1/notifications/push/subscriptions/${encodeURIComponent(id)}`);
}
export function testPush(id: string): Promise<{ queued: boolean; job_id: string }> {
  return api.post<{ queued: boolean; job_id: string }>(`/api/v1/notifications/push/subscriptions/${encodeURIComponent(id)}/test`);
}

export interface PushTestStatus {
  status: "pending" | "sent" | "failed" | "cancelled";
  attempts: number;
}
export function getPushTestStatus(deviceId: string, jobId: string): Promise<PushTestStatus> {
  return api.get<PushTestStatus>(`/api/v1/notifications/push/subscriptions/${encodeURIComponent(deviceId)}/test/${encodeURIComponent(jobId)}`);
}
