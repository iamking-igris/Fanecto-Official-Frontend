import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import { clearAccessToken, setAccessToken } from "../session.ts";
import { trustApi, verificationMime, verificationLimit, verificationPath, requiresManualVerification, isHistoricalStudentReview } from "./trust.ts";

const originalFetch = globalThis.fetch;
const originalBase = process.env.VITE_API_BASE_URL;
beforeEach(() => {
  process.env.VITE_API_BASE_URL = "https://api.example.test";
  setAccessToken("synthetic-token");
});
afterEach(() => {
  globalThis.fetch = originalFetch;
  clearAccessToken();
  if (originalBase === undefined) delete process.env.VITE_API_BASE_URL; else process.env.VITE_API_BASE_URL = originalBase;
});
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const evidence = new File(["%PDF-1.4 test"], "synthetic.pdf", { type: "" });

test("role-specific verification nav and mobile MIME fallback", () => {
  assert.equal(verificationPath("landlord"), "/landlord/verification");
  assert.equal(verificationPath("agent"), "/agent/verification");
  assert.equal(verificationPath("admin"), "/admin/verification");
  assert.equal(verificationPath("student"), "/settings");
  assert.equal(verificationPath("seeker"), "/settings");
  assert.equal(verificationPath("inspector"), "/settings/verification");
  assert.equal(verificationMime(evidence), "application/pdf");
  assert.throws(() => verificationMime({ name: "picture.heic", type: "image/heic", size: 10 }), /PDF/);
  assert.throws(() => verificationMime({ name: "oversized.pdf", type: "application/pdf", size: verificationLimit + 1 }), /20 MB/);
});

test("uploads through the authenticated API and keeps consent and private keys in the submission", async () => {
  const calls: { url: URL; init: RequestInit }[] = [];
  globalThis.fetch = async (url, init) => {
    calls.push({ url: new URL(String(url)), init: init ?? {} });
    return calls.length === 1 ? json({ object_key: "id_document/synthetic/key.pdf" }) : json({ status: "pending" });
  };
  const updates: string[] = [];
  const result = await trustApi.submit("identity", null, { nin_evidence: evidence }, { acknowledged: true, adultConfirmed: true, onProgress: (p) => updates.push(p) });
  assert.equal(result.status, "pending");
  assert.equal(calls[0].url.origin, "https://api.example.test");
  assert.equal(calls[0].url.pathname, "/api/v1/trust/evidence");
  assert.equal(calls[0].init.method, "POST");
  assert.equal(new Headers(calls[0].init.headers).get("Authorization"), "Bearer synthetic-token");
  assert.equal(new Headers(calls[0].init.headers).get("Content-Type"), "application/pdf");
  assert.equal(calls[0].init.body, evidence);
  assert.equal(calls[1].url.pathname, "/api/v1/trust/submissions");
  assert.deepEqual(JSON.parse(String(calls[1].init.body)), { property_id: null, business_registered: null, documents: [{ kind: "nin_evidence", key: "id_document/synthetic/key.pdf" }], acknowledged: true, adult_confirmed: true });
  assert.equal(updates.length, 2);
});

test("no network without consent; a failed stage is explicit and retry reuses a completed upload", async () => {
  let calls = 0;
  globalThis.fetch = async () => { calls++; throw new TypeError("synthetic network failure"); };
  await assert.rejects(trustApi.submit("identity", null, { nin_evidence: evidence }, { acknowledged: true, adultConfirmed: false }), /consent/);
  assert.equal(calls, 0);
  await assert.rejects(trustApi.submit("identity", null, { nin_evidence: evidence }, { acknowledged: true, adultConfirmed: true }), /private document upload did not finish/i);
  assert.equal(calls, 1);
  const staged = new Map<File, string>();
  globalThis.fetch = async () => { calls++; if (calls === 2) return json({ object_key: "id_document/synthetic/key.pdf" }); throw new TypeError("synthetic network failure"); };
  await assert.rejects(trustApi.submit("identity", null, { nin_evidence: evidence }, { acknowledged: true, adultConfirmed: true, staged }), /could not confirm your submission/i);
  assert.equal(staged.size, 1);
  globalThis.fetch = async (url) => { calls++; assert.match(String(url), /\/submissions$/); return json({ status: "pending" }); };
  await trustApi.submit("identity", null, { nin_evidence: evidence }, { acknowledged: true, adultConfirmed: true, staged });
  assert.equal(calls, 4);
});

test("admin filters are carried to the queue endpoint", async () => {
  globalThis.fetch = async (url) => {
    const parsed = new URL(String(url));
    assert.equal(parsed.pathname, "/api/v1/trust/admin/queue");
    assert.deepEqual(Object.fromEntries(parsed.searchParams), { status: "pending", offset: "100", role: "agent", scope: "property" });
    return json([]);
  };
  assert.deepEqual(await trustApi.queue("pending", 100, "agent", "property"), []);
});

test("private viewer requests a particular revision and page with authentication, returning only a JPEG blob", async () => {
  globalThis.fetch = async (url, init) => {
    const parsed = new URL(String(url));
    assert.equal(parsed.pathname, "/api/v1/trust/admin/synthetic-review/document/nin_evidence/preview");
    assert.deepEqual(Object.fromEntries(parsed.searchParams), { revision: "4", page: "2" });
    assert.equal(new Headers(init?.headers).get("Authorization"), "Bearer synthetic-token");
    return json({ page: 2, pages: 3, mime: "image/jpeg", image_base64: "/9j/2Q==" });
  };
  const preview = await trustApi.preview("synthetic-review", "nin_evidence", 4, 2);
  assert.equal(preview.page, 2);
  assert.equal(preview.pages, 3);
  assert.equal(preview.image.type, "image/jpeg");
  assert.deepEqual(new Uint8Array(await preview.image.arrayBuffer()), new Uint8Array([255, 216, 255, 217]));
});

test("viewer rejects non-raster, wrong-page and invalid preview responses", async () => {
  const valid = { page: 1, pages: 2, mime: "image/jpeg", image_base64: "/9j/2Q==" };
  for (const body of [{ ...valid, mime: "application/pdf" }, { ...valid, page: 2 },
    { ...valid, pages: 201 }, { ...valid, image_base64: "AAAA" }, { url: "https://example.test/document" }]) {
    globalThis.fetch = async () => json(body);
    await assert.rejects(trustApi.preview("synthetic", "nin_evidence", 1, 1), /invalid document preview/);
  }
});

test("only provider and inspector roles require document checks; student history is not actionable", () => {
  for (const role of ["landlord", "agent", "inspector"] as const) {
    assert.equal(requiresManualVerification(role), true);
    assert.equal(isHistoricalStudentReview(role), false);
  }
  for (const role of ["student", "seeker"] as const) {
    assert.equal(requiresManualVerification(role), false);
    assert.equal(isHistoricalStudentReview(role), true);
  }
  assert.equal(requiresManualVerification("admin"), false);
});
