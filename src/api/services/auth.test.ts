import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { canPublishAgent } from "../../lib/fanecto/agent-listing-policy.ts";

import { profileUpdateBody, toFanectoUser, startGoogle, completeGoogle, readGoogleVerifier, clearGoogleVerifier, type UserPublicDto } from "./auth.ts";
import { getAccessToken, clearAccessToken } from "../session.ts";
import { createHash } from "node:crypto";

function dto(over: Partial<UserPublicDto> = {}): UserPublicDto {
  return {
    id: "user-1",
    email: "ada@fanecto.test",
    role: "inspector",
    display_name: "Ada Okonkwo",
    account_status: "active",
    verification_status: "pending",
    fanecto_verified: false,
    ...over,
  };
}

describe("toFanectoUser", () => {
  it("maps profile, fee, join date, and identity document fields", () => {
    const user = toFanectoUser(
      dto({
        bio: "Inspector in Yaba",
        school: "UNILAG",
        campus: "Akoka",
        area: "Yaba",
        city: "Lagos",
        inspector_fee_min: 15000,
        inspector_fee_max: 30000,
        created_at: "2026-01-15T00:00:00Z",
        identity_document_label: "National ID",
        identity_document_on_file: true,
      }),
    );
    assert.equal(user.bio, "Inspector in Yaba");
    assert.equal(user.school, "UNILAG");
    assert.equal(user.campus, "Akoka");
    assert.equal(user.area, "Yaba");
    assert.equal(user.city, "Lagos");
    assert.equal(user.feeRangeMin, 15000);
    assert.equal(user.feeRangeMax, 30000);
    assert.equal(user.joinedAt, "2026-01-15T00:00:00Z");
    assert.equal(user.identityDocumentLabel, "National ID");
    assert.equal(user.identityDocumentOnFile, true);
  });

  it("maps agent service_areas from /auth/me", () => {
    const user = toFanectoUser(dto({ role: "agent", service_areas: ["Yaba", "Akoka"] }));
    assert.deepEqual(user.serviceAreas, ["Yaba", "Akoka"]);
  });

  it("leaves absent strings empty and clears null fees", () => {
    const user = toFanectoUser(
      dto({
        bio: null,
        city: null,
        inspector_fee_min: null,
        inspector_fee_max: null,
        identity_document_on_file: false,
      }),
    );
    assert.equal(user.bio, "");
    assert.equal(user.city, "");
    assert.equal(user.school, "");
    assert.equal(user.feeRangeMin, undefined);
    assert.equal(user.feeRangeMax, undefined);
    assert.equal(user.joinedAt, "");
    assert.equal(user.identityDocumentOnFile, false);
    assert.equal(user.identityDocumentLabel, undefined);
  });
});

describe("profileUpdateBody", () => {
  it("sends only provided keys and uses null to clear", () => {
    assert.deepEqual(
      profileUpdateBody({
        bio: null,
        city: "Lagos",
        feeRangeMin: 10000,
        feeRangeMax: null,
      }),
      {
        bio: null,
        city: "Lagos",
        inspector_fee_min: 10000,
        inspector_fee_max: null,
      },
    );
  });

  it("sends agent service_areas on PATCH /auth/me", () => {
    assert.deepEqual(
      profileUpdateBody({ serviceAreas: ["Yaba", "Surulere"] }),
      { service_areas: ["Yaba", "Surulere"] },
    );
  });
});


describe("agent listing test capability", () => {
  it("allows only active agents and preserves real verification", () => {
    const testAgent = toFanectoUser(dto({ role: "agent", verification_status: "unverified", agent_listing_test_mode: true }));
    assert.equal(canPublishAgent(testAgent), false);
    assert.equal(testAgent.verificationStatus, "unverified");
    assert.equal(testAgent.fanectoVerified, false);
    assert.equal(canPublishAgent({ ...testAgent, accountStatus: "suspended" }), false);
    assert.equal(canPublishAgent({ ...testAgent, agentListingTestMode: false }), false);
    assert.equal(canPublishAgent({ ...testAgent, agentListingTestMode: false, verificationStatus: "verified" }), true);
    assert.equal(canPublishAgent(toFanectoUser(dto({ role: "landlord", agent_listing_test_mode: true }))), false);
    assert.equal(canPublishAgent(toFanectoUser(dto({ role: "agent" }))), false);
  });
});

describe("browser-bound Google OAuth", () => {
  it("binds start to the tab, only accepts Google's authorization origin, and exchanges the handoff over POST", async () => {
    const originalFetch = globalThis.fetch;
    const originalBase = process.env.VITE_API_BASE_URL;
    const originalStorage = Object.getOwnPropertyDescriptor(globalThis, "sessionStorage");
    const storage = new Map<string, string>();
    Object.defineProperty(globalThis, "sessionStorage", { configurable: true, value: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
      removeItem: (key: string) => storage.delete(key),
    } });
    process.env.VITE_API_BASE_URL = "https://api.example.test";
    let calls = 0;
    try {
      globalThis.fetch = async (url, init) => {
        calls++;
        const path = new URL(String(url)).pathname;
        const body = JSON.parse(String(init?.body));
        assert.equal(init?.method, "POST");
        assert.equal(new Headers(init?.headers).get("Authorization"), null);
        if (calls === 1) {
          assert.equal(path, "/api/v1/auth/google/start");
          assert.equal(body.intent, "register");
          assert.equal(body.role, "student");
          const verifier = readGoogleVerifier()!;
          assert.match(verifier, /^[a-f0-9]{64}$/);
          assert.equal(body.browser_challenge, createHash("sha256").update(verifier).digest("hex"));
          assert.ok(!JSON.stringify(body).includes(verifier));
          return new Response(JSON.stringify({ configured: true, authorization_url: "https://accounts.google.com/o/oauth2/v2/auth?state=synthetic" }), { status: 200 });
        }
        assert.equal(path, "/api/v1/auth/google/complete");
        assert.equal(body.handoff, "synthetic-handoff");
        assert.equal(body.browser_verifier, readGoogleVerifier());
        if (calls === 2) return new Response(JSON.stringify({ status: "profile_required" }));
        assert.equal(body.phone, "+2348000000000");
        return new Response(JSON.stringify({ status: "authenticated", access_token: "synthetic-jwt", token_type: "bearer", user: dto({ role: "student" }) }));
      };
      assert.equal((await startGoogle("register", "student")).configured, true);
      const verifier = readGoogleVerifier()!;
      assert.equal((await completeGoogle("synthetic-handoff", verifier)).status, "profile_required");
      assert.equal(readGoogleVerifier(), verifier);
      const session = await completeGoogle("synthetic-handoff", verifier, { phone: "+2348000000000" });
      assert.equal(session.status, "authenticated");
      assert.equal(getAccessToken(), "synthetic-jwt");
      assert.equal(readGoogleVerifier(), null);
      globalThis.fetch = async () => new Response(JSON.stringify({ configured: true, authorization_url: "https://accounts.google.com.example.test/o/oauth2/v2/auth" }));
      await assert.rejects(startGoogle("login"), /Unexpected Google sign-in URL/);
      assert.equal(readGoogleVerifier(), null);
    } finally {
      clearGoogleVerifier();
      clearAccessToken();
      globalThis.fetch = originalFetch;
      if (originalBase === undefined) delete process.env.VITE_API_BASE_URL; else process.env.VITE_API_BASE_URL = originalBase;
      if (originalStorage) Object.defineProperty(globalThis, "sessionStorage", originalStorage);
      else Reflect.deleteProperty(globalThis, "sessionStorage");
    }
  });
});
