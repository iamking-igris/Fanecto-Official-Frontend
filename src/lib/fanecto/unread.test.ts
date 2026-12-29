import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ChatMessage, Conversation } from "./types.ts";
import { isConversationUnread } from "./unread.ts";

function conversation(over: Partial<Conversation> = {}): Conversation {
  return {
    id: "c1",
    context: "rental",
    title: "Rental chat",
    participantIds: ["me", "them"],
    circumventionWarnings: 0,
    restricted: false,
    updatedAt: "2026-12-01T00:00:00Z",
    ...over,
  };
}

function message(over: Partial<ChatMessage> = {}): ChatMessage {
  return {
    id: "m1",
    conversationId: "c1",
    senderId: "them",
    body: "Hello",
    createdAt: "2026-12-02T00:00:00Z",
    ...over,
  };
}

describe("isConversationUnread", () => {
  it("keeps the server unread count when the thread is not loaded", () => {
    assert.equal(isConversationUnread(conversation({ unreadCount: 2, lastReadAt: null }), "me", []), true);
    assert.equal(isConversationUnread(conversation({ unreadCount: 0, lastReadAt: null }), "me", []), false);
  });

  it("compares loaded messages with the caller's last read", () => {
    const conv = conversation({ lastReadAt: "2026-12-02T00:00:00Z", unreadCount: 3 });
    assert.equal(
      isConversationUnread(conv, "me", [message({ createdAt: "2026-12-01T00:00:00Z" })]),
      false,
    );
    assert.equal(
      isConversationUnread(conv, "me", [message({ createdAt: "2026-12-03T00:00:00Z" })]),
      true,
    );
  });
});

it("a damaged or legacy timestamp never crashes global unread badges", () => {
  const unknown = message({ id: "bad", createdAt: undefined as unknown as string });
  const old = message({ id: "old", createdAt: "2026-12-01T00:00:00Z" });
  const lastReadAt = "2026-12-02T00:00:00Z";
  assert.equal(isConversationUnread(conversation({ lastReadAt, unreadCount: 0 }), "me", [old, unknown]), false);
  assert.equal(isConversationUnread(conversation({ lastReadAt, unreadCount: 2 }), "me", [old, unknown]), true);
  assert.equal(isConversationUnread(conversation({ lastReadAt, unreadCount: 1 }), "me", [unknown]), true);
  assert.equal(isConversationUnread(conversation({ lastReadAt, unreadCount: 0 }), "me", [unknown]), false);
});
