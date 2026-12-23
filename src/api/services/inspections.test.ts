import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";

import { clearAccessToken, setAccessToken } from "../session.ts";
import {
  acceptSuggestedTime,
  cancelInspection,
  chatInspector,
  suggestInspectionTime,
  toInspection,
  type InspectionDto,
} from "./inspections.ts";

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

describe("inspection reschedule and inspector chat API", () => {
  it("maps additive reschedule and inspector-chat fields from the inspection payload", () => {
    const row = toInspection(
      dto({
        suggested_scheduled_at: "2026-12-30T14:00:00Z",
        suggested_date: "2026-12-30",
        suggested_time: "14:00:00",
        suggested_by_user_id: "landlord-1",
        suggested_by_role: "landlord",
        suggested_note: "Keys available later",
        reschedule_status: "pending",
        can_suggest_time: true,
        can_accept_suggested_time: false,
        can_chat_inspector: true,
        inspector_conversation_id: "conv-insp-1",
        property_authorization_status: "reschedule_suggested",
      }),
    );
    assert.equal(row.suggestedScheduledAt, "2026-12-30T14:00:00Z");
    assert.equal(row.suggestedByRole, "landlord");
    assert.equal(row.suggestedNote, "Keys available later");
    assert.equal(row.rescheduleStatus, "pending");
    assert.equal(row.canSuggestTime, true);
    assert.equal(row.canAcceptSuggestedTime, false);
    assert.equal(row.canChatInspector, true);
    assert.equal(row.inspectorConversationId, "conv-insp-1");
  });

  it("posts /suggest-time for a landlord or managing agent and returns the pending suggestion", async () => {
    globalThis.fetch = (async (input, init) => {
      lastCall = { url: String(input), init: init ?? {} };
      return jsonResponse(
        dto({
          suggested_scheduled_at: "2026-12-30T14:00:00.000Z",
          suggested_by_role: "landlord",
          suggested_note: "Keys available later",
          reschedule_status: "pending",
          property_authorization_status: "reschedule_suggested",
          can_suggest_time: true,
          can_accept_suggested_time: false,
        }),
      );
    }) as Stub;

    const result = await suggestInspectionTime("ins-1", {
      suggested_scheduled_at: "2026-12-30T14:00:00.000Z",
      note: "Keys available later",
    });
    assert.equal(lastCall?.url, "https://api.test/api/v1/inspections/ins-1/suggest-time");
    assert.equal(lastCall?.init.method, "POST");
    assert.equal(
      lastCall?.init.body,
      JSON.stringify({
        suggested_scheduled_at: "2026-12-30T14:00:00.000Z",
        note: "Keys available later",
      }),
    );
    assert.equal(result.reschedule_status, "pending");
    assert.equal(toInspection(result).propertyAuthorizationStatus, "reschedule_suggested");
  });

  it("posts /accept-suggested-time with no body and maps the confirmed inspection", async () => {
    globalThis.fetch = (async (input, init) => {
      lastCall = { url: String(input), init: init ?? {} };
      return jsonResponse(
        dto({
          status: "confirmed",
          scheduled_at: "2026-12-30T14:00:00.000Z",
          property_authorization_status: "approved",
          reschedule_status: "accepted",
          suggested_scheduled_at: "2026-12-30T14:00:00.000Z",
          can_accept_suggested_time: false,
        }),
      );
    }) as Stub;

    const result = await acceptSuggestedTime("ins-1");
    assert.equal(lastCall?.url, "https://api.test/api/v1/inspections/ins-1/accept-suggested-time");
    assert.equal(lastCall?.init.method, "POST");
    assert.equal(lastCall?.init.body, undefined);
    const row = toInspection(result);
    assert.equal(row.status, "confirmed");
    assert.equal(row.scheduledAt, "2026-12-30T14:00:00.000Z");
    assert.equal(row.rescheduleStatus, "accepted");
    assert.equal(row.propertyAuthorizationStatus, "approved");
  });

  it("posts a counter-suggestion to /suggest-time", async () => {
    globalThis.fetch = (async (input, init) => {
      lastCall = { url: String(input), init: init ?? {} };
      return jsonResponse(
        dto({
          suggested_scheduled_at: "2026-12-31T09:00:00.000Z",
          suggested_by_role: "inspector",
          suggested_note: "Morning is booked",
          reschedule_status: "pending",
          can_accept_suggested_time: true,
        }),
      );
    }) as Stub;

    const result = await suggestInspectionTime("ins-1", {
      suggested_date: "2026-12-31",
      suggested_time: "09:00",
      reason: "Morning is booked",
    });
    assert.match(lastCall?.url ?? "", /\/suggest-time$/);
    assert.equal(
      lastCall?.init.body,
      JSON.stringify({
        suggested_date: "2026-12-31",
        suggested_time: "09:00",
        reason: "Morning is booked",
      }),
    );
    assert.equal(result.suggested_by_role, "inspector");
    assert.equal(result.can_accept_suggested_time, true);
  });

  it("posts /chat-inspector and returns the dedicated conversation", async () => {
    globalThis.fetch = (async (input, init) => {
      lastCall = { url: String(input), init: init ?? {} };
      return jsonResponse({
        id: "conv-manager-insp",
        context: "inspection",
        property_id: "p-1",
        inspection_id: "ins-1",
        roommate_listing_id: null,
        restricted: false,
        created_at: "2026-12-23T05:00:00Z",
        participant_ids: ["landlord-1", "insp-1"],
      });
    }) as Stub;

    const first = await chatInspector("ins-1");
    assert.equal(lastCall?.url, "https://api.test/api/v1/inspections/ins-1/chat-inspector");
    assert.equal(lastCall?.init.body, JSON.stringify({}));
    assert.equal(first.id, "conv-manager-insp");

    const reused = await chatInspector("ins-1", "Can we confirm access for Saturday?");
    assert.equal(lastCall?.init.body, JSON.stringify({ message: "Can we confirm access for Saturday?" }));
    assert.equal(reused.id, first.id);
  });
});
