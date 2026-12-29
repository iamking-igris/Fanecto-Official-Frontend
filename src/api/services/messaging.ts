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
import { timestampValue } from "../../lib/fanecto/safe-order.ts";
import { resolveChatVerification } from "../../lib/fanecto/chat-verification.ts";
import type { ChatCaseReference, ChatMessage, ChatProfile, Conversation, ConversationContext, MessagePreview, Role } from "@/lib/fanecto/types";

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
  participant_profiles?: Record<string, ChatPersonDto>;
  participant_names?: Record<string, string>;
  /** Optional counterpart card from newer conversation payloads. */
  counterpart?: ChatPersonDto | null;
  /** Optional participant list from newer conversation payloads. */
  participants?: ChatPersonDto[] | Record<string, ChatPersonDto> | null;
  pinned_message?: MessagePreviewDto | null;
}

/** Public person card on conversation participants, counterpart, or senders. */
export interface ChatPersonDto {
  id?: string;
  user_id?: string;
  display_name?: string | null;
  role?: Role | string;
  avatar_url?: string | null;
  created_at?: string;
  identity_verified?: boolean;
  fanecto_verified?: boolean;
  verification_status?: string;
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
  case_reference?: ChatCaseReference | null;
  like_count?: number;
  liked_by_me?: boolean;
  reply_to?: MessagePreviewDto | null;
  attachments?: { object_key: string; name: string; mime_type: string; size: number; duration?: number | null }[];
  sender?: ChatPersonDto | null;
  sender_name?: string | null;
  fanecto_verified?: boolean;
  verification_status?: string;
  identity_verified?: boolean;
}

export interface MessageAttachmentInput { object_key: string; name: string; duration?: number }

// --- Mapping ---------------------------------------------------------------

const CONTEXTS: readonly string[] = ["rental", "inspection", "roommate", "agreement", "support"];

const CONTEXT_LABELS: Record<string, string> = {
  rental: "Rental chat",
  inspection: "Inspection chat",
  roommate: "Roommate chat",
  agreement: "Agreement chat",
  support: "Fanecto Support",
};

export type ChatVerificationFallback = {
  id: string;
  role?: string;
  displayName?: string;
  avatar?: string;
  joinedAt?: string;
  fanectoVerified?: boolean;
  verificationStatus?: string;
  identityVerified?: boolean;
};

function personId(person: ChatPersonDto | null | undefined, fallbackId?: string): string {
  return [person?.id, person?.user_id, fallbackId].find((id): id is string => typeof id === "string" && !!id.trim())?.trim() ?? "";
}

function collectConversationPeople(dto: ConversationDto): Map<string, ChatPersonDto> {
  const people = new Map<string, ChatPersonDto>();
  const remember = (id: string, person: ChatPersonDto | undefined) => {
    if (!id || !asRecord(person)) return;
    people.set(id, { ...people.get(id), ...person, id });
  };

  for (const [id, profile] of Object.entries(dto.participant_profiles ?? {})) {
    remember(id, profile);
  }

  const participants = dto.participants;
  if (Array.isArray(participants)) {
    for (const person of participants) {
      remember(personId(person), person);
    }
  } else if (participants && typeof participants === "object") {
    for (const [id, person] of Object.entries(participants)) {
      remember(personId(person, id), person);
    }
  }

  if (dto.counterpart) {
    remember(personId(dto.counterpart), dto.counterpart);
  }

  return people;
}

function toChatProfile(
  id: string,
  person: ChatPersonDto | undefined,
  displayName: string,
  fallback?: ChatVerificationFallback,
): ChatProfile {
  const verification = resolveChatVerification(person, fallback);
  const role = (verification.role || fallback?.role || person?.role || "student") as Role;
  return {
    id,
    displayName: displayName || person?.display_name || fallback?.displayName || "Chat participant",
    avatar: person?.avatar_url ?? fallback?.avatar ?? "",
    role,
    joinedAt: person?.created_at || fallback?.joinedAt || "",
    identityVerified: verification.identityVerified,
    fanectoVerified: verification.fanectoVerified,
    verificationStatus: verification.verificationStatus,
  };
}

function fallbackById(
  fallbackUsers: ChatVerificationFallback[] | undefined,
  id: string,
): ChatVerificationFallback | undefined {
  return fallbackUsers?.find((user) => user.id === id);
}

/**
 * Backend `ConversationOut` → frontend `Conversation`.
 * The backend has no title column — the label is derived from the conversation
 * `context` (a real server field), never invented per-thread content.
 * `updatedAt` falls back to `created_at` (no last-message timestamp exists).
 * `lastReadAt` and `unreadCount` are the caller's, so badges survive reload.
 */
export function toConversation(
  dto: ConversationDto,
  fallbackUsers?: ChatVerificationFallback[],
): Conversation {
  const context = (CONTEXTS.includes(dto.context) ? dto.context : "rental") as ConversationContext;
  const unread = dto.unread_count;
  const participantIds = dto.participant_ids ?? [];
  const people = collectConversationPeople(dto);
  const participantProfiles: Record<string, ChatProfile> = {};

  for (const id of participantIds) {
    const person = people.get(id);
    const fallback = fallbackById(fallbackUsers, id);
    if (!person && !fallback) continue;
    participantProfiles[id] = toChatProfile(
      id,
      person,
      dto.participant_names?.[id] || person?.display_name || "",
      fallback,
    );
  }

  // Keep counterpart / extra participant cards even if ids were omitted.
  for (const [id, person] of people) {
    if (participantProfiles[id]) continue;
    if (participantIds.length && !participantIds.includes(id)) continue;
    participantProfiles[id] = toChatProfile(
      id,
      person,
      dto.participant_names?.[id] || person.display_name || "",
      fallbackById(fallbackUsers, id),
    );
  }

  return {
    id: dto.id,
    context,
    title: CONTEXT_LABELS[dto.context] ?? "Conversation",
    participantIds,
    propertyId: dto.property_id ?? undefined,
    inspectionId: dto.inspection_id ?? undefined,
    roommateListingId: dto.roommate_listing_id ?? undefined,
    circumventionWarnings: 0, // not tracked server-side; never fabricated
    restricted: dto.restricted,
    updatedAt: timestampValue(dto.updated_at) !== null ? dto.updated_at! : timestampValue(dto.created_at) !== null ? dto.created_at : "",
    lastReadAt: typeof dto.last_read_at === "string" && dto.last_read_at ? dto.last_read_at : null,
    peerReads: dto.peer_reads ?? {},
    participantNames: dto.participant_names ?? {},
    participantProfiles,
    pinnedMessage: toMessagePreview(dto.pinned_message),
    unreadCount: typeof unread === "number" && Number.isFinite(unread) ? Math.max(0, Math.trunc(unread)) : 0,
  };
}

/** Backend `MessageOut` → frontend `ChatMessage`. */
export function toMessage(
  dto: MessageDto,
  fallbackUsers?: ChatVerificationFallback[],
): ChatMessage {
  const kind = dto.kind === "rent" || dto.kind === "quote" || dto.kind === "system" ? dto.kind : "text";
  const senderSource: ChatPersonDto | undefined = dto.sender
    ? dto.sender
    : dto.fanecto_verified !== undefined ||
        dto.verification_status !== undefined ||
        dto.identity_verified !== undefined ||
        dto.sender_name
      ? {
          id: dto.sender_id,
          display_name: dto.sender_name,
          fanecto_verified: dto.fanecto_verified,
          verification_status: dto.verification_status,
          identity_verified: dto.identity_verified,
        }
      : undefined;
  const senderFallback = fallbackById(fallbackUsers, dto.sender_id);
  const sender =
    senderSource || senderFallback
      ? toChatProfile(
          dto.sender_id,
          senderSource,
          dto.sender_name || senderSource?.display_name || "",
          senderFallback,
        )
      : undefined;
  return {
    id: dto.id,
    conversationId: dto.conversation_id,
    senderId: dto.sender_id,
    body: typeof dto.body === "string" ? dto.body : "",
    createdAt: timestampValue(dto.created_at) !== null ? dto.created_at : "",
    kind,
    status: "sent",
    quoteId: dto.quote_id ?? undefined,
    caseReference: dto.case_reference ?? undefined,
    likeCount: dto.like_count ?? 0,
    likedByMe: dto.liked_by_me ?? false,
    replyTo: toMessagePreview(dto.reply_to),
    sender,
    attachments: dto.attachments?.map((a, index) => ({
      id: `${dto.id}-${index}`, name: a.name, mimeType: a.mime_type, size: a.size,
      kind: a.mime_type.startsWith("audio/") ? "audio" : a.mime_type.startsWith("image/") ? "image" : "document",
      duration: a.duration ?? undefined, messageId: dto.id, conversationId: dto.conversation_id, attachmentIndex: index,
    })),
  };
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function looksLikeConversation(payload: Record<string, unknown>): boolean {
  return (
    typeof payload.id === "string" && !!payload.id &&
    typeof payload.context === "string" && CONTEXTS.includes(payload.context) &&
    typeof payload.restricted === "boolean" &&
    timestampValue(payload.created_at) !== null &&
    Array.isArray(payload.participant_ids) && payload.participant_ids.every(id => typeof id === "string")
  );
}

function looksLikeMessage(payload: Record<string, unknown>): boolean {
  const attachments = payload.attachments;
  const validAttachments = Array.isArray(attachments) && attachments.every(value => {
    const item = asRecord(value);
    return item && typeof item.name === "string" && typeof item.mime_type === "string" && typeof item.size === "number";
  });
  return (
    typeof payload.id === "string" && !!payload.id &&
    typeof payload.conversation_id === "string" && !!payload.conversation_id &&
    typeof payload.sender_id === "string" &&
    typeof payload.body === "string" &&
    typeof payload.kind === "string" && ["text", "attachment", "system", "quote", "rent"].includes(payload.kind) &&
    timestampValue(payload.created_at) !== null &&
    (attachments == null ? payload.kind !== "attachment" : validAttachments) &&
    (payload.kind !== "quote" && payload.kind !== "rent" || typeof payload.quote_id === "string")
  );
}

function nonEmptyText(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value : undefined;
}

/** Profile updates may ride on thin socket events, but never make these
 * envelopes a replacement for the caller-specific REST conversation. */
function updateLiveProfiles(
  conversation: Conversation,
  people: Map<string, ChatPersonDto>,
  names: Record<string, unknown> | null,
  fallbackUsers?: ChatVerificationFallback[],
): Conversation {
  const profiles = { ...conversation.participantProfiles };
  const participantNames = { ...conversation.participantNames };
  let touched = false;
  for (const id of conversation.participantIds) {
    const person = people.get(id);
    const name = nonEmptyText(names?.[id]) || nonEmptyText(person?.display_name);
    if (!person && !name) continue;
    const fallback = { ...fallbackById(fallbackUsers, id), ...profiles[id], id };
    const profile = toChatProfile(id, person, name || fallback.displayName || participantNames[id] || "", fallback);
    profiles[id] = profile;
    if (profile.displayName !== "Chat participant") participantNames[id] = profile.displayName;
    touched = true;
  }
  return touched ? { ...conversation, participantProfiles: profiles, participantNames } : conversation;
}

/** WebSocket messages are invalidation envelopes unless they actually contain
 * a complete message. REST responses supply bodies, dates, attachments and
 * caller-specific metadata. A preview/sender card alone must never overwrite
 * a complete row (including one just returned by sendMessage). */
export function applyMessagingLiveEvent(
  conversations: Conversation[],
  messages: ChatMessage[],
  event: { type: string; payload: Record<string, unknown> },
  fallbackUsers?: ChatVerificationFallback[],
): { conversations: Conversation[]; messages: ChatMessage[] } {
  const payload = asRecord(event.payload) ?? {};
  if (event.type === "conversation.updated") {
    if (typeof payload.id !== "string") return { conversations, messages };
    const existing = conversations.find(c => c.id === payload.id);
    if (existing) {
      const people = collectConversationPeople(payload as unknown as ConversationDto);
      const names = asRecord(payload.participant_names);
      return { conversations: conversations.map(c => c.id === existing.id
        ? updateLiveProfiles(c, people, names, fallbackUsers) : c), messages };
    }
    if (looksLikeConversation(payload)) {
      return { conversations: [toConversation(payload as unknown as ConversationDto, fallbackUsers), ...conversations], messages };
    }
    return { conversations, messages };
  }

  if (event.type !== "message.created") return { conversations, messages };
  const nested = asRecord(payload.message) ?? payload;
  const conversationId = nonEmptyText(nested.conversation_id) ?? nonEmptyText(payload.conversation_id);
  const senderId = nonEmptyText(nested.sender_id) ?? nonEmptyText(payload.sender_id);
  const messageId = nonEmptyText(nested.id) ?? nonEmptyText(payload.id);
  if (!conversationId || !senderId) return { conversations, messages };
  const sender = (asRecord(nested.sender) ?? asRecord(payload.sender)) as ChatPersonDto | null;
  const senderFallback = fallbackById(fallbackUsers, senderId);
  const people = new Map<string, ChatPersonDto>();
  if (sender) people.set(senderId, sender);
  const nextConversations = conversations.map(c => c.id === conversationId
    ? updateLiveProfiles(c, people, !sender && senderFallback?.displayName ? { [senderId]: senderFallback.displayName } : null, fallbackUsers)
    : c);
  const existing = messages.find(m => m.id === messageId && m.conversationId === conversationId && m.senderId === senderId);
  const complete = looksLikeMessage(nested);
  if (existing && timestampValue(existing.createdAt) !== null && typeof existing.body === "string") {
    // The persisted send/history response remains authoritative even if a
    // socket copy arrives later. Only refresh explicitly supplied sender data.
    if (!sender) return { conversations: nextConversations, messages };
    const fallback = { ...senderFallback, ...existing.sender, id: senderId };
    const profile = toChatProfile(senderId, sender, nonEmptyText(sender.display_name) || fallback.displayName || "", fallback);
    return { conversations: nextConversations, messages: messages.map(m => m === existing ? { ...m, sender: profile } : m) };
  }
  if (!complete) return { conversations: nextConversations, messages };
  const mapped = toMessage(nested as unknown as MessageDto, fallbackUsers);
  const nextMessages = existing ? messages.map(m => m === existing ? mapped : m) :
    messages.some(m => m.id === mapped.id) ? messages : [...messages, mapped];
  return { conversations: nextConversations, messages: nextMessages };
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
export function sendMessage(conversationId: string, body: string, attachments: MessageAttachmentInput[] = [], replyToId?: string, caseReference?: Pick<ChatCaseReference, "source" | "id">): Promise<MessageDto> {
  return api.post<MessageDto>(
    `/api/v1/messages/conversations/${encodeURIComponent(conversationId)}`,
    { body, attachments, reply_to_id: replyToId, case_source: caseReference?.source, case_id: caseReference?.id },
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


export function listConversationCases(conversationId: string): Promise<ChatCaseReference[]> {
  return api.get(`/api/v1/messages/conversations/${encodeURIComponent(conversationId)}/cases`);
}
