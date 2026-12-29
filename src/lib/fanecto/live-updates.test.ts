import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";

import {
  liveUpdatesSocketUrl,
  parseLiveEvent,
} from "../../api/services/realtime.ts";
import {
  createLiveUpdatesClient,
  LIVE_AUTH_CLOSE_CODE,
  type LiveSocketLike,
} from "./live-updates.ts";
import { badgesFromLiveEvent, targetsForLiveEvent } from "./live-refresh.ts";

class MockSocket implements LiveSocketLike {
  static instances: MockSocket[] = [];
  readyState = 0;
  sent: string[] = [];
  onopen: ((event?: unknown) => void) | null = null;
  onmessage: ((event: { data: unknown }) => void) | null = null;
  onclose: ((event: { code: number }) => void) | null = null;
  onerror: ((event?: unknown) => void) | null = null;
  url: string;

  constructor(url: string) {
    this.url = url;
    MockSocket.instances.push(this);
  }

  send(data: string) {
    this.sent.push(data);
  }

  close(code = 1000) {
    this.readyState = 3;
    this.onclose?.({ code });
  }

  open() {
    this.readyState = 1;
    this.onopen?.();
  }

  emit(payload: unknown) {
    this.onmessage?.({ data: typeof payload === "string" ? payload : JSON.stringify(payload) });
  }
}

afterEach(() => {
  MockSocket.instances = [];
});

describe("live updates socket URL", () => {
  it("maps http API origins to ws and https origins to wss", () => {
    assert.equal(
      liveUpdatesSocketUrl("abc", "http://localhost:8000"),
      "ws://localhost:8000/api/v1/ws?token=abc",
    );
    assert.equal(
      liveUpdatesSocketUrl("abc", "https://fanecto-api.example"),
      "wss://fanecto-api.example/api/v1/ws?token=abc",
    );
  });

  it("skips the socket when the API URL or token is missing", () => {
    assert.equal(liveUpdatesSocketUrl("abc", ""), null);
    assert.equal(liveUpdatesSocketUrl("", "https://api.test"), null);
    assert.equal(liveUpdatesSocketUrl(null, "https://api.test"), null);
  });
});

describe("live event dispatch", () => {
  it("parses the envelope and maps store refresh targets", () => {
    const badges = parseLiveEvent({
      type: "badges.updated",
      payload: {
        unread_messages: 2,
        unread_notifications: 1,
        pending_agreements: 3,
        pending_inspections: 4,
      },
    });
    assert.equal(badges?.type, "badges.updated");
    assert.deepEqual(targetsForLiveEvent(badges!), ["badges"]);

    const message = parseLiveEvent({
      type: "message.created",
      payload: { id: "m1", conversation_id: "c1" },
    });
    assert.deepEqual(targetsForLiveEvent(message!), ["conversations", "messages", "badges"]);

    const agreement = parseLiveEvent({ type: "agreement.updated", payload: { id: "a1" } });
    assert.deepEqual(targetsForLiveEvent(agreement!), ["agreements", "badges"]);

    const inspection = parseLiveEvent({ type: "inspection.updated", payload: { id: "i1" } });
    assert.deepEqual(targetsForLiveEvent(inspection!), ["inspections", "badges"]);
  });

  it("does not clear badges on a legacy empty invalidation event", () => {
    assert.equal(badgesFromLiveEvent({ type: "badges.updated", payload: {} }), null);
    const summary = badgesFromLiveEvent({ type: "badges.updated", payload: {
      unread_messages: 0, unread_notifications: 2, pending_agreements: 0,
      pending_inspections: 0, disputes_open: 0, identity_pending: 1, support_open: 0,
    } });
    assert.equal(summary?.disputes_open, 0);
    assert.equal(summary?.identity_pending, 1);
  });

  it("delivers badges, message, agreement, and inspection events to the client handler", async () => {
    const seen: string[] = [];
    const client = createLiveUpdatesClient({
      getToken: () => "token-1",
      getBaseUrl: () => "https://api.test",
      socketFactory: (url) => new MockSocket(url),
      onEvent: (event) => seen.push(event.type),
      pingIntervalMs: 60_000,
    });
    client.start();
    const socket = MockSocket.instances[0];
    assert.ok(socket);
    assert.equal(socket.url, "wss://api.test/api/v1/ws?token=token-1");
    socket.open();
    socket.emit({ type: "heartbeat" });
    socket.emit({ type: "badges.updated", payload: { unread_messages: 1 } });
    socket.emit({ type: "message.created", payload: { conversation_id: "c1" } });
    socket.emit({ type: "agreement.updated", payload: { id: "a1" } });
    socket.emit({ type: "inspection.updated", payload: { id: "i1" } });
    assert.deepEqual(seen, [
      "badges.updated",
      "message.created",
      "agreement.updated",
      "inspection.updated",
    ]);
    client.stop();
  });
});

describe("reconnect and 4401 handling", () => {
  it("reconnects after a normal drop and does not retry after 4401 until the token changes", async () => {
    let token = "token-1";
    const client = createLiveUpdatesClient({
      getToken: () => token,
      getBaseUrl: () => "http://localhost:8000",
      socketFactory: (url) => new MockSocket(url),
      onEvent: () => undefined,
      reconnectBaseMs: 20,
      reconnectMaxMs: 20,
      pingIntervalMs: 60_000,
    });
    client.start();
    const first = MockSocket.instances[0];
    first.open();
    first.close(1006);
    await new Promise((resolve) => setTimeout(resolve, 50));
    assert.equal(MockSocket.instances.length, 2);
    assert.equal(MockSocket.instances[1].url, "ws://localhost:8000/api/v1/ws?token=token-1");

    MockSocket.instances[1].open();
    MockSocket.instances[1].close(LIVE_AUTH_CLOSE_CODE);
    assert.equal(client.isAuthFailed(), true);
    await new Promise((resolve) => setTimeout(resolve, 60));
    assert.equal(MockSocket.instances.length, 2);

    token = "token-2";
    client.reconnectNow();
    assert.equal(MockSocket.instances.length, 3);
    assert.equal(MockSocket.instances[2].url, "ws://localhost:8000/api/v1/ws?token=token-2");
    client.stop();
  });
});

import { messageRefreshConversationIds } from "./live-refresh.ts";
it("refreshes all distinct conversation IDs in a message burst, never message/payment IDs", () => {
  assert.deepEqual(messageRefreshConversationIds([
    { type: "message.created", payload: { id: "m1", conversation_id: "chat-1" } },
    { type: "message.created", payload: { id: "m2", conversation_id: "chat-2" } },
    { type: "conversation.updated", payload: { id: "chat-1" } },
    { type: "message.created", payload: { id: "m3" } },
    { type: "message.created", payload: { message: { id: "m4", conversation_id: "chat-3" } } },
    { type: "notification.created", payload: { id: "notification-id" } },
  ], "active"), ["chat-1", "chat-2", "chat-3"]);
  assert.deepEqual(messageRefreshConversationIds([{ type: "message.created", payload: { id: "m1" } }], "active"), ["active"]);
});
