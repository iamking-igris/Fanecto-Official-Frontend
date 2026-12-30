import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { toInspection, type InspectionDto } from "../../api/services/inspections.ts";
import {
  inboxPathForRole,
  inspectionRescheduleView,
  isPendingReschedule,
  needsAccessAttention,
  suggestedScheduledAtFromForm,
} from "./inspection-reschedule.ts";
import type { Inspection, User } from "./types.ts";

function dto(over: Partial<InspectionDto> = {}): InspectionDto {
  return {
    id: "ins-1",
    property_id: "p-1",
    seeker_id: "student-1",
    inspector_id: "insp-1",
    status: "awaiting_property_authorization",
    fee_total: 5000,
    scheduled_at: "2026-12-24T13:00:00Z",
    chat_unlocked: true,
    property_authorization_status: "pending",
    report_status: "not_submitted",
    payout_status: "pending",
    paid_at: "2026-12-23T03:00:00Z",
    created_at: "2026-12-23T02:00:00Z",
    ...over,
  };
}

function viewer(role: User["role"], id: string): Pick<User, "id" | "role"> {
  return { id, role };
}

function pendingFromLandlord(): Inspection {
  return toInspection(
    dto({
      suggested_scheduled_at: "2026-12-30T14:00:00.000Z",
      suggested_date: "2026-12-30",
      suggested_time: "14:00:00",
      suggested_by_user_id: "landlord-1",
      suggested_by_role: "landlord",
      suggested_note: "Keys available later",
      reschedule_status: "pending",
      property_authorization_status: "reschedule_suggested",
      can_suggest_time: true,
      can_accept_suggested_time: false,
      can_chat_inspector: true,
    }),
  );
}

describe("inspection reschedule view model", () => {
  it("renders the landlord pending suggestion banner after POST /suggest-time", () => {
    const inspection = pendingFromLandlord();
    const view = inspectionRescheduleView(inspection, viewer("landlord", "landlord-1"));
    assert.equal(isPendingReschedule(inspection), true);
    assert.equal(needsAccessAttention(inspection), true);
    assert.equal(view.pending, true);
    assert.equal(view.viewerIsSuggester, true);
    assert.equal(view.statusCopy, "Waiting for confirmation on your suggested time");
    assert.equal(view.suggestedByLabel, "Landlord");
    assert.equal(view.note, "Keys available later");
    assert.equal(view.canAccept, false);
    assert.equal(view.canSuggest, true);
    assert.equal(view.showMessageInspector, true);
  });

  it("renders the managing agent pending suggestion banner the same way", () => {
    const inspection = toInspection(
      dto({
        suggested_scheduled_at: "2026-12-30T14:00:00.000Z",
        suggested_by_user_id: "agent-1",
        suggested_by_role: "agent",
        suggested_note: "Tenant is travelling",
        reschedule_status: "pending",
        property_authorization_status: "reschedule_suggested",
        can_suggest_time: true,
        can_accept_suggested_time: false,
        can_chat_inspector: true,
      }),
    );
    const view = inspectionRescheduleView(inspection, viewer("agent", "agent-1"));
    assert.equal(view.statusCopy, "Waiting for confirmation on your suggested time");
    assert.equal(view.suggestedByLabel, "Managing agent");
    assert.equal(view.note, "Tenant is travelling");
    assert.equal(view.showMessageInspector, true);
  });

  it("lets the student or inspector accept a landlord suggestion", () => {
    const studentView = inspectionRescheduleView(
      toInspection(
        dto({
          suggested_scheduled_at: "2026-12-30T14:00:00.000Z",
          suggested_by_user_id: "landlord-1",
          suggested_by_role: "landlord",
          suggested_note: "Keys available later",
          reschedule_status: "pending",
          can_suggest_time: true,
          can_accept_suggested_time: true,
        }),
      ),
      viewer("student", "student-1"),
    );
    assert.equal(studentView.canAccept, true);
    assert.equal(studentView.canSuggest, true);
    assert.equal(studentView.statusCopy, "A new inspection time is waiting for your confirmation");

    const inspectorView = inspectionRescheduleView(
      toInspection(
        dto({
          suggested_scheduled_at: "2026-12-30T14:00:00.000Z",
          suggested_by_user_id: "landlord-1",
          suggested_by_role: "landlord",
          reschedule_status: "pending",
          can_suggest_time: true,
          can_accept_suggested_time: true,
        }),
      ),
      viewer("inspector", "insp-1"),
    );
    assert.equal(inspectorView.canAccept, true);
    assert.equal(inspectorView.canSuggest, true);
  });

  it("updates inspection state after accepting a suggested time", () => {
    const accepted = toInspection(
      dto({
        status: "confirmed",
        scheduled_at: "2026-12-30T14:00:00.000Z",
        property_authorization_status: "approved",
        suggested_scheduled_at: "2026-12-30T14:00:00.000Z",
        suggested_by_user_id: "landlord-1",
        suggested_by_role: "landlord",
        reschedule_status: "accepted",
        can_suggest_time: true,
        can_accept_suggested_time: false,
        can_chat_inspector: true,
      }),
    );
    const view = inspectionRescheduleView(accepted, viewer("student", "student-1"));
    assert.equal(accepted.status, "confirmed");
    assert.equal(accepted.scheduledAt, "2026-12-30T14:00:00.000Z");
    assert.equal(accepted.propertyAuthorizationStatus, "approved");
    assert.equal(accepted.rescheduleStatus, "accepted");
    assert.equal(view.pending, false);
    assert.equal(view.canAccept, false);
    assert.equal(view.canSuggest, true);
    assert.equal(needsAccessAttention(accepted), false);
  });

  it("lets the landlord accept or counter an inspector suggestion", () => {
    const countered = toInspection(
      dto({
        suggested_scheduled_at: "2026-12-31T09:00:00.000Z",
        suggested_by_user_id: "insp-1",
        suggested_by_role: "inspector",
        suggested_note: "Morning is booked",
        reschedule_status: "pending",
        property_authorization_status: "reschedule_suggested",
        can_suggest_time: true,
        can_accept_suggested_time: true,
        can_chat_inspector: true,
      }),
    );
    const view = inspectionRescheduleView(countered, viewer("landlord", "landlord-1"));
    assert.equal(view.pending, true);
    assert.equal(view.viewerIsSuggester, false);
    assert.equal(view.suggestedByLabel, "Inspector");
    assert.equal(view.note, "Morning is booked");
    assert.equal(view.canAccept, true);
    assert.equal(view.canSuggest, true);
    assert.equal(view.statusCopy, "A new inspection time is waiting for your confirmation");
  });

  it("routes landlord, agent, and inspector chat to the matching inbox", () => {
    assert.equal(inboxPathForRole("landlord"), "/landlord/messages");
    assert.equal(inboxPathForRole("agent"), "/agent/messages");
    assert.equal(inboxPathForRole("inspector"), "/inspector/messages");
    assert.equal(inboxPathForRole("admin"), "/admin/communications");
    const withChat = toInspection(
      dto({
        can_chat_inspector: true,
        inspector_conversation_id: "conv-manager-insp",
      }),
    );
    const landlord = inspectionRescheduleView(withChat, viewer("landlord", "landlord-1"));
    assert.equal(landlord.inspectorConversationId, "conv-manager-insp");
    assert.equal(landlord.showMessageInspector, true);
    const inspector = inspectionRescheduleView(withChat, viewer("inspector", "insp-1"));
    assert.equal(inspector.showMessageInspector, true);
    const student = inspectionRescheduleView(withChat, viewer("student", "student-1"));
    assert.equal(student.showMessageInspector, false);
  });

  it("builds an ISO datetime from the date and time form", () => {
    const iso = suggestedScheduledAtFromForm("2026-12-30", "14:00");
    assert.ok(iso);
    assert.equal(new Date(iso!).getFullYear(), 2026);
    assert.equal(suggestedScheduledAtFromForm("bad", "14:00"), null);
  });
});
