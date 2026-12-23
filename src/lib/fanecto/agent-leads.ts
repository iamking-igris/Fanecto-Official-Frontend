import type { Conversation } from "./types.ts";

/** Open rental enquiries: participant rental chats that are not restricted. */
export function isOpenAgentLead(conversation: Conversation, userId: string): boolean {
  if (!userId) return false;
  if (conversation.context !== "rental") return false;
  if (!conversation.participantIds.includes(userId)) return false;
  if (conversation.restricted) return false;
  return true;
}

export function openAgentLeads(conversations: Conversation[], userId: string): Conversation[] {
  return conversations.filter((conversation) => isOpenAgentLead(conversation, userId));
}

export function agentLeadMessagesSearch(conversationId: string): { c: string } {
  return { c: conversationId };
}
