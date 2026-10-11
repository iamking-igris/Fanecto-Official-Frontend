import type { ChatMessage, Conversation } from "./types";

/** True if the conversation has a message from someone else newer than lastReadAt. */
export function isConversationUnread(
  conv: Conversation,
  userId: string,
  messages: ChatMessage[],
): boolean {
  const lastRead = conv.lastReadAt?.[userId];
  const others = messages
    .filter((m) => m.conversationId === conv.id && m.senderId !== userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (!others.length) return false;
  if (!lastRead) return true;
  return others[0].createdAt > lastRead;
}
