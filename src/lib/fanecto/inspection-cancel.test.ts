import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import {
  inspectionCancelReason,
  inspectionCancelRefundCopy,
  inspectionCanCancel,
  inspectionFullRefundIfCancelled,
  inspectionShowsRefundStatus,
  refundStatusLabel,
} from "./inspection-cancel.ts";
import type { Inspection } from "./types.ts";

function inspection(over: Partial<Inspection> = {}): Inspection {
  return {
    id: "ins-1",
    propertyId: "p-1",
    seekerId: "u-student",
    inspectorId: "u-insp",
    fee: 5000,
    status: "awaiting_property_authorization",
    chatUnlocked: true,
    paidAt: "2026-12-23T03:00:00.000Z",
    propertyAuthorizationStatus: "pending",
    createdAt: "2026-12-23T02:00:00.000Z",
    ...over,
  };
}

describe("inspection cancel eligibility", () => {
  it("uses can_cancel when the backend sends it", () => {
    assert.equal(inspectionCanCancel(inspection({ canCancel: true, status: "completed" })), true);
    assert.equal(inspectionCanCancel(inspection({ canCancel: false })), false);
  });

  it("falls back to cancellable statuses for every role surface", () => {
    for (const status of [
      "requested",
      "payment_pending",
      "paid",
      "awaiting_confirmation",
      "awaiting_property_authorization",
      "confirmed",
      "scheduled",
      "in_progress",
    ] as const) {
      assert.equal(inspectionCanCancel(inspection({ status, canCancel: undefined })), true, status);
    }
    assert.equal(inspectionCanCancel(inspection({ status: "completed" })), false);
    assert.equal(inspectionCanCancel(inspection({ status: "cancelled" })), false);
  });
});

describe("inspection cancel modal copy", () => {
  it("tells the student about a full 100% refund while awaiting authorization", () => {
    const copy = inspectionCancelRefundCopy(
      inspection({ fullRefundIfCancelled: true, refundAmount: 5000 }),
      "student",
      5000,
    );
    assert.equal(copy.amountPaid, 5000);
    assert.match(copy.lines.join(" "), /Amount paid: ₦5,000/);
    assert.match(copy.lines.join(" "), /Cancelling now triggers a full refund/);
    assert.match(copy.lines.join(" "), /full 100% refund/);
    assert.match(copy.lines.join(" "), /You will receive/);
  });

  it("tells landlords and agents that the student gets the full refund", () => {
    const landlord = inspectionCancelRefundCopy(
      inspection({ fullRefundIfCancelled: true, refundAmount: 5000 }),
      "landlord",
    );
    const agent = inspectionCancelRefundCopy(
      inspection({ fullRefundIfCancelled: true, refundAmount: 5000 }),
      "agent",
    );
    assert.match(landlord.lines.join(" "), /The student will receive a full 100% refund/);
    assert.match(agent.lines.join(" "), /The student will receive a full 100% refund/);
  });

  it("says there is no automatic refund after authorization", () => {
    const copy = inspectionCancelRefundCopy(
      inspection({
        status: "confirmed",
        propertyAuthorizationStatus: "approved",
        fullRefundIfCancelled: false,
        paidAt: "2026-12-23T03:00:00.000Z",
        fee: 5000,
      }),
      "student",
      5000,
    );
    assert.match(copy.lines.join(" "), /no automatic refund/);
    assert.equal(inspectionFullRefundIfCancelled(inspection({
      status: "confirmed",
      propertyAuthorizationStatus: "approved",
      fullRefundIfCancelled: false,
    })), false);
  });
});

describe("post-cancel refund status", () => {
  it("shows refund badges for recorded refund states", () => {
    const cancelled = inspection({
      status: "cancelled",
      refundEligible: true,
      refundAmount: 5000,
      refundStatus: "refunded",
    });
    assert.equal(inspectionShowsRefundStatus(cancelled), true);
    assert.equal(refundStatusLabel("refunded"), "Refund refunded");
    assert.equal(refundStatusLabel("initiated"), "Refund initiated");
    assert.equal(refundStatusLabel("processing"), "Refund processing");
  });
});

describe("cancel wiring", () => {
  it("posts to the inspection cancel endpoint from the shared modal", () => {
    const dialog = readFileSync(new URL("../../components/fanecto/cancel-inspection-dialog.tsx", import.meta.url), "utf8");
    const store = readFileSync(new URL("./store.ts", import.meta.url), "utf8");
    const service = readFileSync(new URL("../../api/services/inspections.ts", import.meta.url), "utf8");
    const student = readFileSync(new URL("../../routes/inspections.tsx", import.meta.url), "utf8");
    const landlord = readFileSync(new URL("../../routes/landlord/inspections.tsx", import.meta.url), "utf8");
    const agent = readFileSync(new URL("../../routes/agent/inspections.tsx", import.meta.url), "utf8");
    assert.match(service, /\/api\/v1\/inspections\/\$\{encodeURIComponent\(inspectionId\)\}\/cancel/);
    assert.match(store, /svcInspections\.cancelInspection/);
    assert.doesNotMatch(store, /Cancelling an inspection is not supported by the backend yet/);
    assert.doesNotMatch(dialog, /Cancelling an inspection is not supported by the backend yet/);
    assert.match(dialog, /Confirm cancel/);
    assert.match(student, /CancelInspectionButton/);
    assert.match(landlord, /CancelInspectionButton/);
    assert.match(agent, /CancelInspectionButton/);
    assert.equal(inspectionCancelReason("student"), "Student cancelled unfinished inspection");
    assert.equal(inspectionCancelReason("landlord"), "Landlord cancelled inspection");
    assert.equal(inspectionCancelReason("agent"), "Agent cancelled inspection");
  });
});
