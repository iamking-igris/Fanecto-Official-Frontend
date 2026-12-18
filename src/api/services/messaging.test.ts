import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { toConversation, toMessage, type ConversationDto } from "./messaging.ts";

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

it("uses server activity and peer read cursors", () => {
  const stamp = "2026-12-04T12:00:00Z";
  const row = toConversation(dto({ updated_at: stamp, peer_reads: { them: stamp } }));
  assert.equal(row.updatedAt, stamp);
  assert.equal(row.peerReads?.them, stamp);
});

it("maps a server attachment to its authorized message reference", () => {
  const msg = toMessage({
    id: "m1", conversation_id: "c1", sender_id: "me", body: "", kind: "attachment",
    created_at: "2026-12-04T12:00:00Z",
    attachments: [{ object_key: "private-key", name: "voice.weba", mime_type: "audio/webm", size: 123, duration: 5 }],
  });
  assert.equal(msg.attachments?.[0]?.kind, "audio");
  assert.equal(msg.attachments?.[0]?.messageId, "m1");
  assert.equal(msg.attachments?.[0]?.attachmentIndex, 0);
  assert.equal(msg.attachments?.[0]?.previewUrl, undefined);
});

it("maps message interaction data and shared pin", () => {
  const preview = { id: "first", sender_id: "them", kind: "text", body: "Available?" };
  const row = toConversation(dto({ pinned_message: preview }));
  assert.equal(row.pinnedMessage?.id, "first");
  const msg = toMessage({
    id: "second", conversation_id: "c1", sender_id: "me", body: "Yes", kind: "text",
    created_at: "2026-12-04T12:00:00Z", reply_to: preview, like_count: 2, liked_by_me: true,
  });
  assert.equal(msg.replyTo?.senderId, "them");
  assert.equal(msg.likeCount, 2);
  assert.equal(msg.likedByMe, true);
});

it("maps only chat members into limited profiles and tolerates name-only servers", () => {
  const profile = {
    role: "landlord" as const, avatar_url: "https://example.com/avatar.png",
    created_at: "2026-12-01T00:00:00Z", identity_verified: true, fanecto_verified: false,
  };
  const row = toConversation(dto({
    participant_names: { them: "Test Landlord" },
    participant_profiles: { them: profile, outsider: profile },
  }));
  assert.deepEqual(row.participantProfiles?.them, {
    id: "them", displayName: "Test Landlord", avatar: profile.avatar_url,
    role: "landlord", joinedAt: profile.created_at, identityVerified: true, fanectoVerified: false,
  });
  assert.equal(row.participantProfiles?.outsider, undefined);
  assert.deepEqual(toConversation(dto()).participantProfiles, {});
});
