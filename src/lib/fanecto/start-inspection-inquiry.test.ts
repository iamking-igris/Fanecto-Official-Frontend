import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";

import { clearAccessToken, setAccessToken } from "../../api/session.ts";
import type { InspectionDto } from "../../api/services/inspections.ts";
import { submitInspectionInquiry } from "./inspection-inquiry.ts";
import type { User } from "./types.ts";

const realFetch = globalThis.fetch;

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function student(): User {
  return {
    id: "student-1",
    role: "student",
    firstName: "Ada",
    lastName: "Okeke",
    displayName: "Ada Okeke",
    email: "ada@example.test",
    phone: "",
    avatar: "",
    city: "Lagos",
    area: "Yaba",
    bio: "",
    accountStatus: "active",
    verificationStatus: "verified",
    fanectoVerified: false,
    joinedAt: "2026-01-01T00:00:00Z",
  };
}

function directoryInspector(id: string, displayName: string): User & { userId: string } {
  return {
    id,
    userId: id,
    role: "inspector",
    firstName: "Michael",
    lastName: "Anyanwu",
    displayName,
    email: "",
    phone: "",
    avatar: "",
    city: "Lagos",
    area: "Ikeja",
    bio: "",
    accountStatus: "active",
    verificationStatus: "verified",
    fanectoVerified: true,
    joinedAt: "2026-01-01T00:00:00Z",
  };
}

function inspectionDto(over: Partial<InspectionDto> = {}): InspectionDto {
  return {
    id: "ins-1",
    property_id: "prop-94",
    seeker_id: "student-1",
    inspector_id: "insp-a",
    status: "requested",
    fee_total: 0,
    scheduled_at: null,
    chat_unlocked: false,
    property_authorization_status: "not_required",
    report_status: "not_submitted",
    payout_status: "not_applicable",
    paid_at: null,
    created_at: "2026-12-23T00:00:00Z",
    conversation_id: "conv-ins-1",
    ...over,
  };
}

beforeEach(() => {
  process.env.VITE_API_BASE_URL = "https://api.test";
  setAccessToken("token");
});

afterEach(() => {
  globalThis.fetch = realFetch;
  clearAccessToken();
});

describe("startInspectionInquiry", () => {
  it("books a directory inspector who is not in the local users store", async () => {
    const users: User[] = [student()];
    const calls: { url: string; body: unknown }[] = [];
    globalThis.fetch = (async (input, init) => {
      const url = String(input);
      const body = init?.body ? JSON.parse(String(init.body)) : null;
      calls.push({ url, body });
      if (url.includes("/api/v1/inspections/requests")) {
        return jsonResponse(inspectionDto({ inspector_id: "insp-directory" }));
      }
      return jsonResponse({}, 404);
    }) as typeof fetch;

    assert.equal(
      users.some((user) => user.id === "insp-directory"),
      false,
    );

    const result = await submitInspectionInquiry({
      user: student(),
      propertyId: "prop-94",
      inspectorId: "insp-directory",
      inspections: [],
    });

    assert.equal(result.ok, true);
    assert.equal(result.error, undefined);
    assert.equal(result.inspectionId, "ins-1");
    assert.equal(result.conversationId, "conv-ins-1");
    const booking = calls.find((call) => call.url.includes("/api/v1/inspections/requests"));
    assert.ok(booking);
    assert.deepEqual(booking?.body, {
      property_id: "prop-94",
      inspector_id: "insp-directory",
    });
  });

  it("submits the exact unique id when two inspectors share a display name", async () => {
    const first = directoryInspector("insp-michael-1", "Michael Anyanwu");
    const second = directoryInspector("insp-michael-2", "Michael Anyanwu");
    const booked: string[] = [];
    globalThis.fetch = (async (input, init) => {
      const url = String(input);
      if (url.includes("/api/v1/inspections/requests")) {
        const body = JSON.parse(String(init?.body ?? "{}")) as { inspector_id: string };
        booked.push(body.inspector_id);
        return jsonResponse(
          inspectionDto({
            id: `ins-${body.inspector_id}`,
            inspector_id: body.inspector_id,
            conversation_id: `conv-${body.inspector_id}`,
          }),
        );
      }
      return jsonResponse({}, 404);
    }) as typeof fetch;

    const a = await submitInspectionInquiry({
      user: student(),
      propertyId: "prop-94",
      inspectorId: first.userId,
      inspector: first,
      inspections: [],
    });
    const b = await submitInspectionInquiry({
      user: student(),
      propertyId: "prop-94",
      inspectorId: second.userId,
      inspector: second,
      inspections: [],
    });

    assert.equal(a.ok, true);
    assert.equal(b.ok, true);
    assert.deepEqual(booked, ["insp-michael-1", "insp-michael-2"]);
    assert.equal(a.conversationId, "conv-insp-michael-1");
    assert.equal(b.conversationId, "conv-insp-michael-2");
  });
});
