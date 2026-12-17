import type { ChatMessage, Conversation } from "./types";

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
  const others = messages
    .filter((m) => m.conversationId === conv.id && m.senderId !== userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (!others.length) return (conv.unreadCount ?? 0) > 0;
  const lastRead = callerLastRead(conv, userId);
  if (!lastRead) return true;
  return others[0].createdAt > lastRead;
}
