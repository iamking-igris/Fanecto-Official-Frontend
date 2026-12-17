/**
 * Messaging service — the ONLY module that talks to `/api/v1/messages/*`.
 *
 * Contract: `src/api/contracts.ts` (conversations.list, conversations.create,
 * messages.history, messages.send are `agreed`; conversations.markRead and
 * messages.unreadCount are NOT — see notes there).
 *
 * Rental chats open with `POST /api/v1/messages/conversations` and
 * `{ property_id }`. Inspection is optional and is not required first.
 * Inspection chat still unlocks after quote payment, and roommate chat after
 * the connection is accepted. The backend returns 403 when those gates are
 * not met — surface that, never bypass it.
 */

import { api } from "../client.ts";
import type { ChatMessage, Conversation, ConversationContext } from "@/lib/fanecto/types";

// --- Backend DTOs (verified against app/api/v1/endpoints/messages.py) ------

export interface ConversationDto {
  id: string;
  context: string;
  property_id: string | null;
  inspection_id: string | null;
  roommate_listing_id: string | null;
  restricted: boolean;
  created_at: string;
  participant_ids: string[];
}

export interface MessageDto {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  kind: string;
  created_at: string;
}

// --- Mapping ---------------------------------------------------------------

const CONTEXTS: readonly string[] = ["rental", "inspection", "roommate", "agreement"];

const CONTEXT_LABELS: Record<string, string> = {
  rental: "Rental chat",
  inspection: "Inspection chat",
  roommate: "Roommate chat",
  agreement: "Agreement chat",
};

/**
 * Backend `ConversationOut` → frontend `Conversation`.
 * The backend has no title column — the label is derived from the conversation
 * `context` (a real server field), never invented per-thread content.
 * `updatedAt` falls back to `created_at` (no last-message timestamp exists).
 */
export function toConversation(dto: ConversationDto): Conversation {
  const context = (CONTEXTS.includes(dto.context) ? dto.context : "rental") as ConversationContext;
  return {
    id: dto.id,
    context,
    title: CONTEXT_LABELS[dto.context] ?? "Conversation",
    participantIds: dto.participant_ids ?? [],
    propertyId: dto.property_id ?? undefined,
    inspectionId: dto.inspection_id ?? undefined,
    roommateListingId: dto.roommate_listing_id ?? undefined,
    circumventionWarnings: 0, // not tracked server-side; never fabricated
    restricted: dto.restricted,
    updatedAt: dto.created_at,
  };
}

/** Backend `MessageOut` → frontend `ChatMessage`. */
export function toMessage(dto: MessageDto): ChatMessage {
  const kind = dto.kind === "quote" || dto.kind === "system" ? dto.kind : "text";
  return {
    id: dto.id,
    conversationId: dto.conversation_id,
    senderId: dto.sender_id,
    body: dto.body,
    createdAt: dto.created_at,
    kind,
    status: "sent",
  };
}

// --- Operations ------------------------------------------------------------

export interface ConversationCreateInput {
  property_id: string;
}

/**
 * POST /api/v1/messages/conversations — open or reuse a rental chat.
 * Body is exactly `{ property_id }`. Response is `ConversationDto`.
 */
export function createConversation(input: ConversationCreateInput): Promise<ConversationDto> {
  return api.post<ConversationDto>("/api/v1/messages/conversations", {
    property_id: input.property_id,
  });
}

/** GET /api/v1/messages/conversations — the caller's conversations (auth). */
export function listConversations(): Promise<ConversationDto[]> {
  return api.get<ConversationDto[]>("/api/v1/messages/conversations");
}

/** GET /api/v1/messages/conversations/{id} — message history (participant only). */
export function listMessages(conversationId: string): Promise<MessageDto[]> {
  return api.get<MessageDto[]>(
    `/api/v1/messages/conversations/${encodeURIComponent(conversationId)}`,
  );
}

/** POST /api/v1/messages/conversations/{id} — send one message (gate enforced). */
export function sendMessage(conversationId: string, body: string): Promise<MessageDto> {
  return api.post<MessageDto>(
    `/api/v1/messages/conversations/${encodeURIComponent(conversationId)}`,
    { body },
  );
}
