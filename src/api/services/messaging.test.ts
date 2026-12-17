import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { toConversation, type ConversationDto } from "./messaging.ts";

function dto(over: Partial<ConversationDto> = {}): ConversationDto {
  return {
    id: "c1",
    context: "rental",
    property_id: "p1",
    inspection_id: null,
    roommate_listing_id: null,
    restricted: false,
    created_at: "2026-12-01T00:00:00Z",
    participant_ids: ["me", "them"],
    ...over,
  };
}

describe("toConversation", () => {
  it("keeps the caller's unread count and last read", () => {
    const row = toConversation(dto({ unread_count: 3, last_read_at: "2026-12-02T00:00:00Z" }));
    assert.equal(row.unreadCount, 3);
    assert.equal(row.lastReadAt, "2026-12-02T00:00:00Z");
  });

  it("treats a missing cursor as never read and zero unread", () => {
    const row = toConversation(dto({ unread_count: null, last_read_at: null }));
    assert.equal(row.unreadCount, 0);
    assert.equal(row.lastReadAt, null);
  });
});
