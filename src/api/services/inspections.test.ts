import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";

import { clearAccessToken, setAccessToken } from "../session.ts";
import { cancelInspection, toInspection, type InspectionDto } from "./inspections.ts";

type Stub = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

const realFetch = globalThis.fetch;
let lastCall: { url: string; init: RequestInit } | null = null;

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function dto(over: Partial<InspectionDto> = {}): InspectionDto {
  return {
    id: "ins-1",
    property_id: "p-1",
    seeker_id: "student-1",
    inspector_id: "insp-1",
    status: "awaiting_property_authorization",
    fee_total: 5000,
    scheduled_at: "2026-12-24T03:07:00Z",
    chat_unlocked: true,
    property_authorization_status: "pending",
    report_status: "not_submitted",
    payout_status: "pending",
    paid_at: "2026-12-23T03:00:00Z",
    created_at: "2026-12-23T02:00:00Z",
    can_cancel: true,
    full_refund_if_cancelled: true,
    refund_eligible: false,
    refund_amount: 5000,
    ...over,
  };
}

beforeEach(() => {
  process.env.VITE_API_BASE_URL = "https://api.test";
  setAccessToken("token");
  lastCall = null;
});

afterEach(() => {
  globalThis.fetch = realFetch;
  clearAccessToken();
});

describe("inspection cancel API", () => {
  it("maps cancellation and refund fields from the inspection payload", () => {
    const row = toInspection(
      dto({
        status: "cancelled",
        cancelled: true,
        can_cancel: false,
        full_refund_if_cancelled: false,
        refund_eligible: true,
        refund_amount: 5000,
        refund_status: "refunded",
        cancelled_at: "2026-12-23T04:00:00Z",
        cancellation_reason: "Student cancelled unfinished inspection",
      }),
    );
    assert.equal(row.status, "cancelled");
    assert.equal(row.canCancel, false);
    assert.equal(row.refundEligible, true);
    assert.equal(row.refundAmount, 5000);
    assert.equal(row.refundStatus, "refunded");
    assert.equal(row.cancellationReason, "Student cancelled unfinished inspection");
  });

  it("posts /api/v1/inspections/{id}/cancel with an optional reason for a student", async () => {
    globalThis.fetch = (async (input, init) => {
      lastCall = { url: String(input), init: init ?? {} };
      return jsonResponse(
        dto({
          status: "cancelled",
          cancelled: true,
          can_cancel: false,
          refund_status: "refunded",
          refund_eligible: true,
          refund_amount: 5000,
        }),
      );
    }) as Stub;

    const result = await cancelInspection("ins-1", "Student cancelled unfinished inspection");
    assert.equal(lastCall?.url, "https://api.test/api/v1/inspections/ins-1/cancel");
    assert.equal(lastCall?.init.method, "POST");
    assert.equal(lastCall?.init.body, JSON.stringify({ reason: "Student cancelled unfinished inspection" }));
    assert.equal(result.status, "cancelled");
    assert.equal(result.refund_status, "refunded");
  });

  it("posts cancel for a landlord or agent without inventing a refund locally", async () => {
    globalThis.fetch = (async (input, init) => {
      lastCall = { url: String(input), init: init ?? {} };
      return jsonResponse(
        dto({
          status: "cancelled",
          refund_status: "initiated",
          refund_eligible: true,
          refund_amount: 5000,
        }),
      );
    }) as Stub;

    const result = await cancelInspection("ins-1", "Landlord cancelled inspection");
    assert.match(lastCall?.url ?? "", /\/api\/v1\/inspections\/ins-1\/cancel$/);
    assert.equal(result.refund_status, "initiated");
    assert.equal(result.refund_amount, 5000);
  });
});
