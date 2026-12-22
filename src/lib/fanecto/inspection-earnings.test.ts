import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { selectInspectorEarnings, sumInspectorShare } from "./inspection-earnings.ts";

describe("selectInspectorEarnings", () => {
  const base = {
    properties: [{ id: "p1", title: "Flat" }],
    inspectionQuotes: [
      {
        id: "iq1",
        inspectionId: "ins1",
        propertyId: "p1",
        studentId: "s1",
        inspectorId: "insp1",
        scheduledAt: "2026-10-20T12:00:00.000Z",
        inspectionFee: 25000,
        transportFee: 0,
        otherFee: 0,
        totalPayable: 25000,
        fanectoShare: 5000,
        inspectorShare: 20000,
        status: "paid" as const,
        createdAt: "2026-10-01T00:00:00.000Z",
      },
    ],
    payouts: [],
    payments: [
      {
        id: "pay1",
        kind: "inspection" as const,
        inspectionId: "ins1",
        payerId: "s1",
        inspectorId: "insp1",
        amount: 25000,
        fanectoShare: 5000,
        inspectorShare: 20000,
        quoteId: "iq1",
        status: "captured" as const,
        createdAt: "2026-10-01T00:00:00.000Z",
        reference: "FCT-INS-1",
      },
    ],
    inspections: [
      {
        id: "ins1",
        propertyId: "p1",
        seekerId: "s1",
        inspectorId: "insp1",
        fee: 25000,
        status: "awaiting_property_authorization" as const,
        paidAt: "2026-10-01T00:00:00.000Z",
        chatUnlocked: true,
        createdAt: "2026-10-01T00:00:00.000Z",
        payoutStatus: "pending" as const,
      },
    ],
  };

  it("pending when paid, no report", () => {
    const rows = selectInspectorEarnings(base, "insp1");
    assert.equal(rows[0]?.bucket, "pending");
    assert.equal(rows[0]?.inspectorShare, 20000);
    assert.equal(rows[0]?.totalPayable, 25000);
    assert.equal(rows[0]?.fanectoShare, 5000);
    assert.equal(rows[0]?.feeBasisNote, "Fanecto deducted 20% from the inspection fee. You receive 80%.");
  });

  it("keeps legacy surcharge copy when the student paid the fee on top", () => {
    const state = {
      ...base,
      inspectionQuotes: [
        {
          ...base.inspectionQuotes[0],
          totalPayable: 30000,
          fanectoShare: 5000,
          inspectorShare: 25000,
        },
      ],
      payments: [
        {
          ...base.payments[0],
          amount: 30000,
          fanectoShare: 5000,
          inspectorShare: 25000,
        },
      ],
    };
    const rows = selectInspectorEarnings(state, "insp1");
    assert.equal(rows[0]?.feeBasisNote, "The student paid the platform fee on top of your quote.");
  });

  it("eligible after report", () => {
    const state = {
      ...base,
      inspections: [
        {
          ...base.inspections[0],
          status: "report_ready" as const,
          reportStatus: "ready" as const,
          payoutStatus: "eligible" as const,
          completedAt: "2026-10-02T00:00:00.000Z",
        },
      ],
    };
    const rows = selectInspectorEarnings(state, "insp1");
    assert.equal(rows[0]?.bucket, "eligible");
  });

  it("excludes cancelled/refunded", () => {
    const state = {
      ...base,
      inspections: [
        {
          ...base.inspections[0],
          status: "cancelled" as const,
          refundStatus: "initiated" as const,
        },
      ],
    };
    const rows = selectInspectorEarnings(state, "insp1");
    assert.equal(rows[0]?.bucket, "excluded");
    assert.equal(sumInspectorShare(rows, ["eligible", "processing"]), 0);
  });
});
