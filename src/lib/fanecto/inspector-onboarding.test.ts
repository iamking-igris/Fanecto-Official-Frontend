import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  deriveOnboardingSteps,
  formatFeeRange,
  isProfileComplete,
  validateFeeRange,
} from "./inspector-onboarding.ts";
import type { User } from "./types.ts";

const base = {
  id: "u-new",
  role: "inspector",
  firstName: "Ada",
  lastName: "Okafor",
  displayName: "Ada Okafor",
  email: "ada@test.demo",
  phone: "0800",
  avatar: "",
  city: "Lagos",
  area: "",
  bio: "",
  accountStatus: "active",
  verificationStatus: "unverified",
  fanectoVerified: false,
  joinedAt: "2026-01-01",
} as User;

describe("fee range", () => {
  it("allows both blank", () => {
    assert.equal(validateFeeRange("", "").ok, true);
  });
  it("rejects partial", () => {
    assert.equal(validateFeeRange("10000", "").ok, false);
  });
  it("requires max >= min", () => {
    assert.equal(validateFeeRange("30000", "10000").ok, false);
    assert.equal(validateFeeRange("10000", "30000").ok, true);
  });
  it("format null when missing", () => {
    assert.equal(formatFeeRange(base), null);
  });
});

describe("onboarding", () => {
  it("checks names without requiring unsupported bio or pricing", () => {
    assert.equal(isProfileComplete(base), true);
    assert.equal(isProfileComplete({ ...base, lastName: " " }), false);
    assert.ok(!deriveOnboardingSteps(base).some((s) => s.id === "fee_range"));
    const steps = deriveOnboardingSteps(base);
    assert.ok(
      steps.some((s) => s.id === "identity" && s.status === "not_started"),
    );
  });
});
