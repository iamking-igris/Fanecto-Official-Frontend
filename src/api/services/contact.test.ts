import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import { clearAccessToken, setAccessToken } from "../session.ts";
import { getContact, listContact, sendContactReply, submitContact } from "./contact.ts";

const originalFetch = globalThis.fetch;
const originalBase = process.env.VITE_API_BASE_URL;
beforeEach(() => {
  process.env.VITE_API_BASE_URL = "https://api.example.test";
  setAccessToken("synthetic-admin-token");
});
afterEach(() => {
  globalThis.fetch = originalFetch;
  clearAccessToken();
  if (originalBase === undefined) delete process.env.VITE_API_BASE_URL;
  else process.env.VITE_API_BASE_URL = originalBase;
});

test("public enquiry uses the real endpoint without authentication", async () => {
  const input = { name: "Synthetic Visitor", email: "visitor@example.com", topic: "Housing", message: "Question about housing" };
  globalThis.fetch = async (url, init) => {
    assert.equal(new URL(String(url)).pathname, "/api/v1/contact");
    assert.equal(init?.method, "POST");
    assert.equal(new Headers(init?.headers).get("Authorization"), null);
    assert.deepEqual(JSON.parse(String(init?.body)), input);
    return new Response(JSON.stringify({ ok: true }), { status: 201 });
  };
  assert.deepEqual(await submitContact(input), { ok: true });
});

test("admin contact listing, detail and email reply use authenticated endpoints", async () => {
  const calls: { url: URL; init: RequestInit }[] = [];
  globalThis.fetch = async (url, init) => {
    calls.push({ url: new URL(String(url)), init: init ?? {} });
    return new Response(JSON.stringify({ status: "sent" }));
  };
  await listContact("new", "test@example.com", 1);
  await getContact("sample");
  await sendContactReply("sample", "stable-request-id", "My answer");
  assert.equal(calls[0].url.pathname, "/api/v1/admin/contact");
  assert.equal(calls[0].url.searchParams.get("q"), "test@example.com");
  assert.equal(calls[0].url.searchParams.get("status"), "new");
  assert.equal(calls[0].url.searchParams.get("page"), "1");
  assert.equal(calls[1].url.pathname, "/api/v1/admin/contact/sample");
  assert.equal(calls[2].url.pathname, "/api/v1/admin/contact/sample/reply");
  assert.deepEqual(JSON.parse(String(calls[2].init.body)), { request_id: "stable-request-id", body: "My answer" });
  for (const call of calls) assert.equal(new Headers(call.init.headers).get("Authorization"), "Bearer synthetic-admin-token");
});
