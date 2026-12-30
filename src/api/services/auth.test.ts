import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { canPublishAgent } from "../../lib/fanecto/agent-listing-policy.ts";

import { profileUpdateBody, toFanectoUser, type UserPublicDto } from "./auth.ts";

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
