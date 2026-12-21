import { api } from "../client.ts";
import { apiBaseUrl } from "../config.ts";

export type PeerPresence = { online: boolean; last_seen: string | null };
export type ChatActivity = "typing" | "recording";
export type PresenceSnapshot = {
  peers: Record<string, PeerPresence>;
  activities: Record<string, Record<string, ChatActivity>>;
};

export function presenceSocketUrl(): string | null {
  const base = apiBaseUrl();
  if (!base) return null;
  const url = new URL(base + "/api/v1/messages/presence/ws");
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  return url.toString();
}

export function getPresenceSettings() {
  return api.get<{ visible: boolean }>("/api/v1/messages/presence/settings");
}

export function savePresenceSettings(visible: boolean) {
  return api.put<{ visible: boolean }>("/api/v1/messages/presence/settings", { visible });
}
