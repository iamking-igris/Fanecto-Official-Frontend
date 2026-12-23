import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  canCancelInspection,
  canCreateQuote,
  canPayQuote,
  canDecideAccess,
  canSubmitReport,
  canRate,
  refundEligibleReason,
} from "./inspection-guards.ts";
import type { Inspection, InspectionQuote, Property, User } from "./types.ts";

function baseInspection(over: Partial<Inspection> = {}): Inspection {
  return {
    id: "ins-1",
    propertyId: "p-1",
    seekerId: "u-student",
    inspectorId: "u-insp",
    fee: 25000,
    status: "requested",
    chatUnlocked: true,
    createdAt: "2026-10-01T00:00:00.000Z",
    ...over,
  };
}

function baseQuote(over: Partial<InspectionQuote> = {}): InspectionQuote {
  return {
    id: "iq-1",
    inspectionId: "ins-1",
    propertyId: "p-1",
    inspectorId: "u-insp",
    studentId: "u-student",
    scheduledAt: "2026-10-20T12:00:00.000Z",
    inspectionFee: 20000,
    transportFee: 5000,
    otherFee: 0,
    totalPayable: 25000,
    fanectoShare: 5000,
    inspectorShare: 20000,
    status: "accepted",
    createdAt: "2026-10-01T00:00:00.000Z",
    version: 1,
    ...over,
  };
}

describe("canCancelInspection", () => {
  it("allows requested", () => {
    assert.equal(canCancelInspection(baseInspection()).ok, true);
  });
  it("allows in_progress", () => {
    const r = canCancelInspection(baseInspection({ status: "in_progress" }));
    assert.equal(r.ok, true);
  });
  it("allows paid and awaiting confirmation", () => {
    assert.equal(canCancelInspection(baseInspection({ status: "paid" })).ok, true);
    assert.equal(canCancelInspection(baseInspection({ status: "awaiting_confirmation" })).ok, true);
  });
  it("honours canCancel from the backend", () => {
    assert.equal(canCancelInspection(baseInspection({ status: "requested", canCancel: false })).ok, false);
    assert.equal(canCancelInspection(baseInspection({ status: "completed", canCancel: true })).ok, true);
  });
  it("blocks completed", () => {
    assert.equal(canCancelInspection(baseInspection({ status: "completed" })).ok, false);
  });
});

describe("canCreateQuote", () => {
  it("allows requested", () => {
    assert.equal(canCreateQuote(baseInspection()).ok, true);
  });
  it("blocks paid", () => {
    assert.equal(
      canCreateQuote(baseInspection({ paidAt: "2026-10-02T00:00:00.000Z", status: "awaiting_property_authorization" })).ok,
      false,
    );
  });
  it("blocks cancelled", () => {
    assert.equal(canCreateQuote(baseInspection({ status: "cancelled" })).ok, false);
  });
});

describe("canPayQuote", () => {
  const q = baseQuote();
  it("allows latest accepted", () => {
    assert.equal(canPayQuote(q, baseInspection({ status: "payment_pending" }), q, false).ok, true);
  });
  it("blocks superseded latest mismatch", () => {
    const other = baseQuote({ id: "iq-2" });
    assert.equal(canPayQuote(q, baseInspection({ status: "payment_pending" }), other, false).ok, false);
  });
  it("blocks duplicate payment", () => {
    assert.equal(canPayQuote(q, baseInspection({ status: "payment_pending" }), q, true).ok, false);
  });
});

describe("canDecideAccess", () => {
  const prop = {
    id: "p-1",
    landlordId: "u-ll",
    agentId: "u-ag",
  } as Property;
  const landlord = { id: "u-ll", role: "landlord" } as User;
  const stranger = { id: "u-x", role: "student" } as User;
  it("allows landlord when paid and pending", () => {
    const ins = baseInspection({
      status: "awaiting_property_authorization",
      propertyAuthorizationStatus: "pending",
      paidAt: "2026-10-02",
    });
    assert.equal(canDecideAccess(ins, landlord, prop, true).ok, true);
  });
  it("rejects stranger", () => {
    const ins = baseInspection({
      status: "awaiting_property_authorization",
      propertyAuthorizationStatus: "pending",
    });
    assert.equal(canDecideAccess(ins, stranger, prop, true).ok, false);
  });
  it("rejects unpaid", () => {
    const ins = baseInspection({
      status: "awaiting_property_authorization",
      propertyAuthorizationStatus: "pending",
    });
    assert.equal(canDecideAccess(ins, landlord, prop, false).ok, false);
  });
});

describe("canSubmitReport / canRate / refund", () => {
  it("report only assigned inspector ready status", () => {
    const ins = baseInspection({
      status: "confirmed",
      propertyAuthorizationStatus: "approved",
    });
    assert.equal(canSubmitReport(ins, "u-insp").ok, true);
    assert.equal(canSubmitReport(ins, "u-other").ok, false);
  });
  it("rate once after report", () => {
    const ins = baseInspection({ status: "report_ready" });
    assert.equal(canRate(ins, "u-student").ok, true);
    assert.equal(canRate(ins, "u-insp").ok, false);
    assert.equal(canRate({ ...ins, ratingSubmitted: true }, "u-student").ok, false);
  });
  it("refund eligible only with payment and no report", () => {
    assert.equal(refundEligibleReason(baseInspection(), true, false), "eligible");
    assert.equal(refundEligibleReason(baseInspection(), false, false), "not_applicable");
    assert.equal(refundEligibleReason(baseInspection(), true, true), "not_applicable");
  });
});
