import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  resolveChatVerification,
  shouldShowFanectoVerifiedBadge,
  shouldShowIdentityVerifiedBadge,
  shouldShowMessageSenderName,
} from "./chat-verification.ts";

describe("resolveChatVerification", () => {
  it("maps present payload fields", () => {
    const row = resolveChatVerification({
      role: "landlord",
      fanecto_verified: true,
      verification_status: "verified",
    });
    assert.equal(row.fanectoVerified, true);
    assert.equal(row.verificationStatus, "verified");
    assert.equal(row.identityVerified, true);
    assert.equal(row.role, "landlord");
  });

  it("treats missing fields as false and unverified", () => {
    const row = resolveChatVerification({});
    assert.equal(row.fanectoVerified, false);
    assert.equal(row.verificationStatus, "unverified");
    assert.equal(row.identityVerified, false);
  });

  it("falls back to store data when the payload omits verification fields", () => {
    const row = resolveChatVerification(
      { role: "agent" },
      {
        role: "agent",
        fanectoVerified: true,
        verificationStatus: "verified",
      },
    );
    assert.equal(row.fanectoVerified, true);
    assert.equal(row.verificationStatus, "verified");
    assert.equal(row.identityVerified, true);
  });

  it("keeps an explicit payload false instead of the store fallback", () => {
    const row = resolveChatVerification(
      { fanecto_verified: false, verification_status: "pending" },
      { fanectoVerified: true, verificationStatus: "verified" },
    );
    assert.equal(row.fanectoVerified, false);
    assert.equal(row.verificationStatus, "pending");
    assert.equal(row.identityVerified, false);
  });

  it("maps identity_verified when verification_status is absent", () => {
    const row = resolveChatVerification({ identity_verified: true });
    assert.equal(row.verificationStatus, "verified");
    assert.equal(row.identityVerified, true);
  });
});

describe("badge visibility", () => {
  it("shows the Fanecto Verified check only for verified providers", () => {
    assert.equal(
      shouldShowFanectoVerifiedBadge({ role: "landlord", fanectoVerified: true }),
      true,
    );
    assert.equal(
      shouldShowFanectoVerifiedBadge({ role: "agent", fanectoVerified: true }),
      true,
    );
    assert.equal(
      shouldShowFanectoVerifiedBadge({
        role: "inspector",
        fanectoVerified: true,
      }),
      true,
    );
    assert.equal(
      shouldShowFanectoVerifiedBadge({ role: "student", fanectoVerified: true }),
      false,
    );
    assert.equal(
      shouldShowFanectoVerifiedBadge({
        role: "landlord",
        fanectoVerified: false,
      }),
      false,
    );
    assert.equal(shouldShowFanectoVerifiedBadge(null), false);
  });

  it("shows identity verified only for verified status", () => {
    assert.equal(
      shouldShowIdentityVerifiedBadge({ verificationStatus: "verified" }),
      true,
    );
    assert.equal(
      shouldShowIdentityVerifiedBadge({ identityVerified: true }),
      true,
    );
    assert.equal(
      shouldShowIdentityVerifiedBadge({ verificationStatus: "pending" }),
      false,
    );
    assert.equal(shouldShowIdentityVerifiedBadge({}), false);
  });

  it("shows sender names in multi-party, agreement, and inspection chats", () => {
    assert.equal(
      shouldShowMessageSenderName({
        participantIds: ["a", "b", "c"],
        context: "rental",
      }),
      true,
    );
    assert.equal(
      shouldShowMessageSenderName({
        participantIds: ["a", "b"],
        context: "agreement",
      }),
      true,
    );
    assert.equal(
      shouldShowMessageSenderName({
        participantIds: ["a", "b"],
        context: "inspection",
      }),
      true,
    );
    assert.equal(
      shouldShowMessageSenderName({
        participantIds: ["a", "b"],
        context: "rental",
      }),
      false,
    );
  });
});
