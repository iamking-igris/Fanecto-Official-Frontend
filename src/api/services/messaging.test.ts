import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { applyMessagingLiveEvent, toConversation, toMessage, type ConversationDto } from "./messaging.ts";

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
  it("keeps support conversations labelled as Fanecto Support", () => {
    const row = toConversation(dto({ context: "support", property_id: null }));
    assert.equal(row.context, "support");
    assert.equal(row.title, "Fanecto Support");
  });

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
    verificationStatus: "verified",
  });
  assert.equal(row.participantProfiles?.outsider, undefined);
  assert.deepEqual(toConversation(dto()).participantProfiles, {});
});

it("maps verification_status and fanecto_verified from counterpart and participants", () => {
  const row = toConversation(dto({
    participant_names: { them: "Ada Agent" },
    counterpart: {
      id: "them",
      role: "agent",
      display_name: "Ada Agent",
      fanecto_verified: true,
      verification_status: "verified",
    },
  }));
  assert.equal(row.participantProfiles?.them?.fanectoVerified, true);
  assert.equal(row.participantProfiles?.them?.verificationStatus, "verified");
  assert.equal(row.participantProfiles?.them?.identityVerified, true);
});

it("treats missing verification fields as false and unverified", () => {
  const row = toConversation(dto({
    participant_profiles: {
      them: {
        role: "landlord",
        avatar_url: null,
        created_at: "2026-12-01T00:00:00Z",
      },
    },
  }));
  assert.equal(row.participantProfiles?.them?.fanectoVerified, false);
  assert.equal(row.participantProfiles?.them?.identityVerified, false);
  assert.equal(row.participantProfiles?.them?.verificationStatus, "unverified");
});

it("falls back to store profile data when the conversation payload omits verification", () => {
  const row = toConversation(
    dto({ participant_names: { them: "Store Landlord" } }),
    [{
      id: "them",
      role: "landlord",
      displayName: "Store Landlord",
      fanectoVerified: true,
      verificationStatus: "verified",
    }],
  );
  assert.equal(row.participantProfiles?.them?.fanectoVerified, true);
  assert.equal(row.participantProfiles?.them?.verificationStatus, "verified");
  assert.equal(row.participantProfiles?.them?.role, "landlord");
});

it("maps sender verification on messages and falls back to the store", () => {
  const mapped = toMessage({
    id: "m2", conversation_id: "c1", sender_id: "them", body: "Hi", kind: "text",
    created_at: "2026-12-04T12:00:00Z",
    sender: { id: "them", role: "inspector", display_name: "Chioma", fanecto_verified: true, verification_status: "verified" },
  });
  assert.equal(mapped.sender?.fanectoVerified, true);
  assert.equal(mapped.sender?.verificationStatus, "verified");

  const missing = toMessage({
    id: "m3", conversation_id: "c1", sender_id: "them", body: "Hi", kind: "text",
    created_at: "2026-12-04T12:00:00Z",
  });
  assert.equal(missing.sender, undefined);

  const fallback = toMessage(
    {
      id: "m4", conversation_id: "c1", sender_id: "them", body: "Hi", kind: "text",
      created_at: "2026-12-04T12:00:00Z",
    },
    [{ id: "them", role: "inspector", displayName: "Chioma", fanectoVerified: true, verificationStatus: "verified" }],
  );
  assert.equal(fallback.sender?.fanectoVerified, true);
  assert.equal(fallback.sender?.role, "inspector");
});

it("applies live conversation and message payloads without dropping existing rows", () => {
  const conversations = [toConversation(dto({
    participant_names: { them: "Test Landlord" },
    participant_profiles: {
      them: {
        role: "landlord", avatar_url: null, created_at: "2026-12-01T00:00:00Z",
        identity_verified: false, fanecto_verified: false,
      },
    },
  }))];
  const updated = applyMessagingLiveEvent(conversations, [], {
    type: "conversation.updated",
    payload: {
      ...dto({
        participant_names: { them: "Test Landlord" },
        counterpart: { id: "them", role: "landlord", fanecto_verified: true, verification_status: "verified" },
      }),
    },
  });
  assert.equal(updated.conversations[0]?.participantProfiles?.them?.fanectoVerified, true);

  const liveMessage = applyMessagingLiveEvent(updated.conversations, [], {
    type: "message.created",
    payload: {
      id: "live-1",
      conversation_id: "c1",
      sender_id: "them",
      body: "On my way",
      kind: "text",
      created_at: "2026-12-04T13:00:00Z",
      sender: { id: "them", role: "landlord", fanecto_verified: true, verification_status: "verified" },
    },
  });
  assert.equal(liveMessage.messages[0]?.sender?.fanectoVerified, true);
  assert.equal(liveMessage.conversations[0]?.participantProfiles?.them?.verificationStatus, "verified");
});

it("maps report, dispute and ticket references without confusing them with quote messages", () => {
  for (const type of ["report", "dispute", "support"] as const) {
    const reference = { id: "case-1", source: type === "support" ? "support" as const : "dispute" as const, type, subject: "Case", status: "resolved" };
    const mapped = toMessage({ id: "m1", conversation_id: "c1", sender_id: "admin", body: "Resolved", kind: "text", created_at: "2026-12-04T12:00:00Z", case_reference: reference });
    assert.deepEqual(mapped.caseReference, reference);
    assert.equal(mapped.kind, "text");
    assert.equal(mapped.quoteId, undefined);
  }
});

it("does not manufacture a partial message from the backend's message.created envelope", () => {
  const conversations = [toConversation(dto({ restricted: true, unread_count: 2 }))];
  const event = {
    type: "message.created",
    payload: {
      id: "m-send",
      conversation_id: "c1",
      sender_id: "them",
      kind: "text",
      sender: { id: "them", display_name: "Verified landlord", role: "landlord", fanecto_verified: true },
      last_message: { id: "m-send", sender_id: "them", body: "Preview only", kind: "text" },
    },
  };
  const beforeResponse = applyMessagingLiveEvent(conversations, [], event);
  assert.equal(beforeResponse.messages.length, 0);
  assert.equal(beforeResponse.conversations[0].participantProfiles?.them?.fanectoVerified, true);
  const sent = toMessage({ id: "m-send", conversation_id: "c1", sender_id: "them", body: "Full message",
    kind: "text", created_at: "2026-12-30T00:01:00Z", like_count: 2, liked_by_me: true,
    reply_to: { id: "reply", sender_id: "me", body: "Question", kind: "text" } });
  const afterResponse = applyMessagingLiveEvent(conversations, [sent], event);
  assert.equal(afterResponse.messages[0].createdAt, sent.createdAt);
  assert.equal(afterResponse.messages[0].body, "Full message");
  assert.equal(afterResponse.messages[0].replyTo?.id, "reply");
  assert.equal(afterResponse.messages[0].likedByMe, true);
  assert.equal(afterResponse.messages[0].likeCount, 2);
  assert.equal(afterResponse.conversations[0].restricted, true);
  assert.equal(afterResponse.conversations[0].unreadCount, 2);
});

it("profile-only conversation updates do not replace permissions, pin or read state", () => {
  const current = toConversation(dto({ restricted: true, unread_count: 3,
    last_read_at: "2026-12-03T00:00:00Z", pinned_message: { id:"pin", sender_id:"me", kind:"text", body:"Pinned" } }));
  const result = applyMessagingLiveEvent([current], [], {
    type: "conversation.updated",
    payload: { id:"c1", participant_ids:["me", "them"],
      participants:[{ id:"them", role:"landlord", display_name:"Updated", fanecto_verified:true }],
    },
  });
  const row = result.conversations[0];
  assert.equal(row.restricted, true);
  assert.equal(row.updatedAt, current.updatedAt);
  assert.equal(row.lastReadAt, current.lastReadAt);
  assert.equal(row.unreadCount, 3);
  assert.equal(row.pinnedMessage?.id, "pin");
  assert.equal(row.participantProfiles?.them?.displayName, "Updated");
  assert.equal(applyMessagingLiveEvent([], [], {type:"conversation.updated",payload:{id:"c1",participants:[{id:"them"}]}}).conversations.length,0);
});
