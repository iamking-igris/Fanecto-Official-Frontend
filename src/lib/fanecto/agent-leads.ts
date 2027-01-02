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

import type { Agreement } from "../../api/services/agreements.ts";

export type AgentPipelineItem =
  | { kind: "agreement"; id: string; agreement: Agreement; conversation?: Conversation; updatedAt: string }
  | { kind: "chat"; id: string; conversation: Conversation; updatedAt: string };

export function agentPipeline(conversations: Conversation[], agreements: Agreement[], userId: string): AgentPipelineItem[] {
  if (!userId) return [];
  const chats = conversations.filter(c => c.participantIds.includes(userId) && !c.restricted && ["rental", "agreement"].includes(c.context));
  const own = agreements.filter(a => a.agent_id === userId);
  const linked = new Set<string>();
  const items: AgentPipelineItem[] = own.map(a => {
    const conversation = chats.find(c => c.id === a.conversation_id || c.agreementId === a.id);
    if (conversation) linked.add(conversation.id);
    return { kind: "agreement", id: a.id, agreement: a, conversation, updatedAt: a.history.at(-1)?.at ?? conversation?.updatedAt ?? "" };
  });
  for (const c of chats) {
    if (!linked.has(c.id)) items.push({ kind: "chat", id: c.id, conversation: c, updatedAt: c.updatedAt });
  }
  return items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function leadPeer(c: Conversation, userId: string) {
  const id = c.participantIds.find(id => id !== userId) ?? "";
  const profile = c.participantProfiles?.[id];
  return { name: profile?.displayName || c.participantNames?.[id] || (c.context === "agreement" ? "Landlord" : "Student"), avatar: profile?.avatar };
}
