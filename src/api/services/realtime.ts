/**
 * Live-update and navbar badge API.
 *
 * REST: GET /api/v1/notifications/summary (alias GET /api/v1/badges)
 * Socket: /api/v1/ws?token=<access_token>
 *
 * URL derivation stays in this module so tests can cover http→ws / https→wss
 * without opening a real connection.
 */

import { api } from "../client.ts";
import { apiBaseUrl } from "../config.ts";

export interface BadgeSummary {
  unread_messages: number;
  unread_notifications: number;
  pending_agreements: number;
  pending_inspections: number;
  disputes_open: number;
  identity_pending?: number;
  support_open?: number;
}

export const EMPTY_BADGES: BadgeSummary = {
  unread_messages: 0,
  unread_notifications: 0,
  pending_agreements: 0,
  pending_inspections: 0,
  disputes_open: 0,
  identity_pending: 0,
  support_open: 0,
};

export type LiveEventType =
  | "connected"
  | "heartbeat"
  | "pong"
  | "message.created"
  | "conversation.updated"
  | "agreement.updated"
  | "inspection.updated"
  | "notification.created"
  | "notification.updated"
  | "property.updated"
  | "badges.updated";

export interface LiveEvent {
  type: string;
  payload: Record<string, unknown>;
}

function asCount(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.trunc(n);
}

/** Normalise a badge payload from REST or a `badges.updated` event. */
export function toBadgeSummary(raw: unknown): BadgeSummary {
  const row = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  return {
    unread_messages: asCount(row.unread_messages),
    unread_notifications: asCount(row.unread_notifications),
    pending_agreements: asCount(row.pending_agreements),
    pending_inspections: asCount(row.pending_inspections),
    disputes_open: asCount(row.disputes_open),
    identity_pending: asCount(row.identity_pending),
    support_open: asCount(row.support_open),
  };
}

/**
 * Build `ws(s)://<api-host>/api/v1/ws?token=...` from the configured API origin.
 * Returns null when the backend URL or token is missing so callers can skip
 * the socket without throwing.
 */
export function liveUpdatesSocketUrl(
  token: string | null | undefined,
  baseUrl: string = apiBaseUrl(),
): string | null {
  const trimmedToken = (token ?? "").trim();
  const trimmedBase = (baseUrl ?? "").trim().replace(/\/+$/, "");
  if (!trimmedToken || !trimmedBase) return null;
  try {
    const url = new URL(trimmedBase + "/api/v1/ws");
    if (url.protocol === "https:") url.protocol = "wss:";
    else if (url.protocol === "http:") url.protocol = "ws:";
    else return null;
    url.searchParams.set("token", trimmedToken);
    return url.toString();
  } catch {
    return null;
  }
}

/** Parse a socket frame into the `{ type, payload }` envelope. */
export function parseLiveEvent(raw: unknown): LiveEvent | null {
  let value: unknown = raw;
  if (typeof raw === "string") {
    const text = raw.trim();
    if (!text) return null;
    if (text.toLowerCase() === "pong" || text.toLowerCase() === "ping") {
      return { type: text.toLowerCase(), payload: {} };
    }
    try {
      value = JSON.parse(text);
    } catch {
      return null;
    }
  }
  if (!value || typeof value !== "object") return null;
  const row = value as { type?: unknown; payload?: unknown };
  if (typeof row.type !== "string" || !row.type) return null;
  const payload =
    row.payload && typeof row.payload === "object" && !Array.isArray(row.payload)
      ? (row.payload as Record<string, unknown>)
      : {};
  return { type: row.type, payload };
}

/** GET /api/v1/notifications/summary — navbar badge counts for the caller. */
export async function fetchBadgeSummary(): Promise<BadgeSummary> {
  try {
    return toBadgeSummary(await api.get<BadgeSummary>("/api/v1/notifications/summary"));
  } catch (err) {
    const status = (err as { status?: number | null })?.status;
    if (status === 404) {
      return toBadgeSummary(await api.get<BadgeSummary>("/api/v1/badges"));
    }
    throw err;
  }
}
