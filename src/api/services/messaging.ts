/**
 * Messaging service — the ONLY module that talks to `/api/v1/messages/*`.
 *
 * Contract: `src/api/contracts.ts` (conversations.list, conversations.create,
 * messages.history, messages.send, conversations.markRead are `agreed`).
 * `unread_count` rides on the conversation list; there is no separate count route.
 *
 * Rental chats open with `POST /api/v1/messages/conversations` and
 * `{ property_id }`. Inspection is optional and is not required first.
 * Inspection chat still unlocks after quote payment, and roommate chat after
 * the connection is accepted. The backend returns 403 when those gates are
 * not met — surface that, never bypass it.
 */

import { api } from "../client.ts";
import type { ChatMessage, Conversation, ConversationContext, MessagePreview, Role } from "@/lib/fanecto/types";

// --- Backend DTOs (verified against app/api/v1/endpoints/messages.py) ------

export interface ConversationDto {
  id: string;
  context: string;
  property_id: string | null;
  inspection_id: string | null;
  roommate_listing_id: string | null;
  restricted: boolean;
  created_at: string;
  updated_at?: string | null;
  participant_ids: string[];
  /** Messages newer than the caller's read cursor. Optional on older payloads. */
  unread_count?: number | null;
  /** Caller's last-read timestamp. Null when they have never opened the thread. */
  last_read_at?: string | null;
  peer_reads?: Record<string, string | null>;
  participant_profiles?: Record<string, {
    role: Role;
    avatar_url: string | null;
    created_at: string;
    identity_verified: boolean;
    fanecto_verified: boolean;
  }>;
  participant_names?: Record<string, string>;
  pinned_message?: MessagePreviewDto | null;
}

export interface ConversationReadDto {
  conversation_id: string;
  last_read_at: string;
}

export interface MessagePreviewDto { id: string; sender_id: string; body: string; kind: string }
export function toMessagePreview(dto?: MessagePreviewDto | null): MessagePreview | undefined {
  return dto ? { id: dto.id, senderId: dto.sender_id, body: dto.body, kind: dto.kind } : undefined;
}

export interface MessageDto {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  kind: string;
  created_at: string;
  quote_id?: string | null;
  like_count?: number;
  liked_by_me?: boolean;
  reply_to?: MessagePreviewDto | null;
  attachments?: { object_key: string; name: string; mime_type: string; size: number; duration?: number | null }[];
}

export interface MessageAttachmentInput { object_key: string; name: string; duration?: number }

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
 * `lastReadAt` and `unreadCount` are the caller's, so badges survive reload.
 */
export function toConversation(dto: ConversationDto): Conversation {
  const context = (CONTEXTS.includes(dto.context) ? dto.context : "rental") as ConversationContext;
  const unread = dto.unread_count;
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
    updatedAt: dto.updated_at ?? dto.created_at,
    lastReadAt: typeof dto.last_read_at === "string" && dto.last_read_at ? dto.last_read_at : null,
    peerReads: dto.peer_reads ?? {},
    participantNames: dto.participant_names ?? {},
    participantProfiles: Object.fromEntries(
      Object.entries(dto.participant_profiles ?? {})
        .filter(([id]) => dto.participant_ids?.includes(id))
        .map(([id, profile]) => [id, {
          id,
          displayName: dto.participant_names?.[id] || "Chat participant",
          avatar: profile.avatar_url ?? "",
          role: profile.role,
          joinedAt: profile.created_at,
          identityVerified: profile.identity_verified,
          fanectoVerified: profile.fanecto_verified,
        }]),
    ),
    pinnedMessage: toMessagePreview(dto.pinned_message),
    unreadCount: typeof unread === "number" && Number.isFinite(unread) ? Math.max(0, Math.trunc(unread)) : 0,
  };
}

/** Backend `MessageOut` → frontend `ChatMessage`. */
export function toMessage(dto: MessageDto): ChatMessage {
  const kind = dto.kind === "rent" || dto.kind === "quote" || dto.kind === "system" ? dto.kind : "text";
  return {
    id: dto.id,
    conversationId: dto.conversation_id,
    senderId: dto.sender_id,
    body: dto.body,
    createdAt: dto.created_at,
    kind,
    status: "sent",
    quoteId: dto.quote_id ?? undefined,
    likeCount: dto.like_count ?? 0,
    likedByMe: dto.liked_by_me ?? false,
    replyTo: toMessagePreview(dto.reply_to),
    attachments: dto.attachments?.map((a, index) => ({
      id: `${dto.id}-${index}`, name: a.name, mimeType: a.mime_type, size: a.size,
      kind: a.mime_type.startsWith("audio/") ? "audio" : a.mime_type.startsWith("image/") ? "image" : "document",
      duration: a.duration ?? undefined, messageId: dto.id, conversationId: dto.conversation_id, attachmentIndex: index,
    })),
  };
}

// --- Operations ------------------------------------------------------------

export interface ConversationCreateInput {
  property_id: string;
  body?: string;
}

/**
 * POST /api/v1/messages/conversations — open or reuse a rental chat.
 * Body is `{ property_id, body? }`. The backend routes agent-managed listings
 * to the managing agent. Response is `ConversationDto`.
 */
export function createConversation(input: ConversationCreateInput): Promise<ConversationDto> {
  return api.post<ConversationDto>("/api/v1/messages/conversations", {
    property_id: input.property_id,
    ...(input.body ? { body: input.body } : {}),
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
export function sendMessage(conversationId: string, body: string, attachments: MessageAttachmentInput[] = [], replyToId?: string): Promise<MessageDto> {
  return api.post<MessageDto>(
    `/api/v1/messages/conversations/${encodeURIComponent(conversationId)}`,
    { body, attachments, reply_to_id: replyToId },
    attachments.length ? { timeoutMs: 90000 } : {},
  );
}

/** POST /api/v1/messages/conversations/{id}/read — stamp the caller's cursor. */
export function markConversationRead(conversationId: string, throughMessageId?: string): Promise<ConversationReadDto> {
  return api.post<ConversationReadDto>(
    `/api/v1/messages/conversations/${encodeURIComponent(conversationId)}/read`,
    { through_message_id: throughMessageId },
  );
}

export function attachmentUrl(conversationId: string, messageId: string, index: number): Promise<{ url: string }> {
  return api.get(`/api/v1/messages/conversations/${encodeURIComponent(conversationId)}/attachments/${encodeURIComponent(messageId)}/${index}`);
}

export function setMessageLike(conversationId: string, messageId: string, liked: boolean): Promise<{ like_count: number; liked_by_me: boolean }> {
  return api.put(`/api/v1/messages/conversations/${encodeURIComponent(conversationId)}/messages/${encodeURIComponent(messageId)}/like`, { liked });
}

export function setMessagePin(conversationId: string, messageId: string, pinned: boolean): Promise<{ pinned_message: MessagePreviewDto | null }> {
  return api.put(`/api/v1/messages/conversations/${encodeURIComponent(conversationId)}/messages/${encodeURIComponent(messageId)}/pin`, { pinned });
}

export function getMessage(conversationId: string, messageId: string): Promise<MessageDto> {
  return api.get(`/api/v1/messages/conversations/${encodeURIComponent(conversationId)}/messages/${encodeURIComponent(messageId)}`);
}
