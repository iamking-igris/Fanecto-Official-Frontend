/**
 * Debounced live-event fan-out. Bursts of socket events collapse into one
 * targeted refresh per collection so navigation stays snappy.
 */

import type { LiveEvent } from "../../api/services/realtime.ts";
import { toBadgeSummary } from "../../api/services/realtime.ts";

export type LiveRefreshTarget =
  | "conversations"
  | "messages"
  | "agreements"
  | "inspections"
  | "notifications"
  | "properties"
  | "badges";

export function targetsForLiveEvent(event: LiveEvent): LiveRefreshTarget[] {
  switch (event.type) {
    case "message.created":
    case "conversation.updated":
      return ["conversations", "messages", "badges"];
    case "agreement.updated":
      return ["agreements", "badges"];
    case "inspection.updated":
      return ["inspections", "badges"];
    case "notification.created":
    case "notification.updated":
      return ["notifications", "badges"];
    case "property.updated":
      return ["properties"];
    case "badges.updated":
      return ["badges"];
    default:
      return [];
  }
}

/** Refresh every conversation touched by a debounced burst, not just the
 * first one. A message ID is never a conversation ID. */
export function messageRefreshConversationIds(events: LiveEvent[], activeId?: string | null): string[] {
  const ids = new Set<string>();
  for (const event of events) {
    if (event.type !== "message.created" && event.type !== "conversation.updated") continue;
    const nested = event.payload.message;
    const nestedId = nested && typeof nested === "object" && "conversation_id" in nested ? nested.conversation_id : undefined;
    const id = event.payload.conversation_id ?? nestedId ??
      (event.type === "conversation.updated" ? event.payload.id : undefined);
    if (typeof id === "string" && id) ids.add(id);
  }
  if (!ids.size && activeId) ids.add(activeId);
  return [...ids];
}

export function badgesFromLiveEvent(event: LiveEvent) {
  if (event.type !== "badges.updated") return null;
  // Older servers can send an empty invalidation event before the actual
  // summary. Never interpret an invalidation as "everything cleared".
  const required = ["unread_messages", "unread_notifications", "pending_agreements", "pending_inspections"];
  if (!required.every((key) => typeof event.payload[key] === "number")) return null;
  return toBadgeSummary(event.payload);
}

export function createDebouncedLiveRefresh(
  flush: (targets: Set<LiveRefreshTarget>, events: LiveEvent[]) => void,
  waitMs = 180,
) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const pending = new Set<LiveRefreshTarget>();
  const events: LiveEvent[] = [];

  const run = () => {
    timer = undefined;
    if (pending.size === 0) return;
    const targets = new Set(pending);
    const batch = events.splice(0, events.length);
    pending.clear();
    flush(targets, batch);
  };

  return {
    push(event: LiveEvent) {
      events.push(event);
      for (const target of targetsForLiveEvent(event)) pending.add(target);
      if (event.type === "badges.updated") {
        // Badge counts should paint immediately; other collections can wait a beat.
        flush(new Set<LiveRefreshTarget>(["badges"]), [event]);
        pending.delete("badges");
      }
      if (pending.size === 0) {
        events.length = 0;
        return;
      }
      if (timer) clearTimeout(timer);
      timer = setTimeout(run, waitMs);
    },
    flushNow() {
      if (timer) clearTimeout(timer);
      run();
    },
    dispose() {
      if (timer) clearTimeout(timer);
      timer = undefined;
      pending.clear();
      events.length = 0;
    },
  };
}
