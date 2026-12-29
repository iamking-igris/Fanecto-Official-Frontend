import type { ChatMessage, Conversation } from "./types";
import { timestampValue } from "./safe-order.ts";

/** Caller's read cursor. Older persisted rows stored a per-user map. */
function callerLastRead(conv: Conversation, userId: string): string | null {
  const value = conv.lastReadAt as unknown;
  if (typeof value === "string" && value) return value;
  if (value && typeof value === "object") {
    const stamp = (value as Record<string, unknown>)[userId];
    return typeof stamp === "string" && stamp ? stamp : null;
  }
  return null;
}

/**
 * Unread when the server count says so and this thread isn't loaded yet,
 * or when a loaded message from someone else is newer than the caller's cursor.
 */
export function isConversationUnread(
  conv: Conversation,
  userId: string,
  messages: ChatMessage[],
): boolean {
  let latest: number | null = null;
  let hasUnknown = false;
  for (const m of messages) {
    if (m.conversationId !== conv.id || m.senderId === userId) continue;
    const stamp = timestampValue(m.createdAt);
    if (stamp === null) { hasUnknown = true; continue; }
    if (latest === null || stamp > latest) latest = stamp;
  }
  const serverUnread = (conv.unreadCount ?? 0) > 0;
  if (latest === null) return serverUnread;
  const lastRead = timestampValue(callerLastRead(conv, userId));
  if (lastRead === null) return true;
  return latest > lastRead || (hasUnknown && serverUnread);
}
