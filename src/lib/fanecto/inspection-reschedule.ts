/**
 * Inspection reschedule + landlord/agent ↔ inspector chat helpers.
 * Backend flags (`can_suggest_time`, `can_accept_suggested_time`,
 * `can_chat_inspector`) are authoritative when present.
 */

import type { Inspection, Role, User } from "./types.ts";

export const SUGGESTABLE_INSPECTION_STATUSES = [
  "awaiting_property_authorization",
  "confirmed",
  "scheduled",
] as const;

const PROPERTY_SIDE_ROLES = new Set(["landlord", "agent", "admin"]);

export type InspectionViewer = Pick<User, "id" | "role">;

export interface SuggestTimeFormValue {
  date: string;
  time: string;
  note: string;
}

export interface InspectionRescheduleView {
  pending: boolean;
  suggestedAt?: string;
  suggestedWhenLabel?: string;
  suggestedByLabel: string;
  note?: string;
  viewerIsSuggester: boolean;
  statusCopy: string;
  canSuggest: boolean;
  canAccept: boolean;
  canChatInspector: boolean;
  inspectorConversationId?: string;
  showMessageInspector: boolean;
}

export function suggestedByRoleLabel(role?: string | null): string {
  switch (role) {
    case "landlord":
      return "Landlord";
    case "agent":
      return "Managing agent";
    case "inspector":
      return "Inspector";
    case "student":
    case "seeker":
      return "Student";
    case "admin":
      return "Admin";
    default:
      return "Someone";
  }
}

export function isPendingReschedule(inspection: Inspection): boolean {
  if (inspection.rescheduleStatus === "pending" && inspection.suggestedScheduledAt) return true;
  return (
    inspection.propertyAuthorizationStatus === "reschedule_suggested" &&
    Boolean(inspection.suggestedScheduledAt)
  );
}

export function inspectionCanSuggestTime(
  inspection: Inspection,
  viewer: InspectionViewer | null | undefined,
): boolean {
  if (typeof inspection.canSuggestTime === "boolean") return inspection.canSuggestTime;
  if (!viewer) return false;
  if (!inspection.paidAt) return false;
  if (!SUGGESTABLE_INSPECTION_STATUSES.includes(inspection.status as (typeof SUGGESTABLE_INSPECTION_STATUSES)[number])) {
    return false;
  }
  if (inspection.reportStatus === "ready") return false;
  return ["student", "seeker", "inspector", "landlord", "agent", "admin"].includes(viewer.role);
}

export function inspectionCanAcceptSuggestedTime(
  inspection: Inspection,
  viewer: InspectionViewer | null | undefined,
): boolean {
  if (typeof inspection.canAcceptSuggestedTime === "boolean") return inspection.canAcceptSuggestedTime;
  if (!viewer || !isPendingReschedule(inspection)) return false;
  if (inspection.suggestedByUserId && inspection.suggestedByUserId === viewer.id) return false;
  const suggestedBy = inspection.suggestedByRole ?? "";
  if (PROPERTY_SIDE_ROLES.has(suggestedBy)) {
    return viewer.role === "inspector" || viewer.role === "student" || viewer.role === "seeker";
  }
  if (PROPERTY_SIDE_ROLES.has(viewer.role)) return true;
  if (suggestedBy === "inspector") return viewer.role === "student" || viewer.role === "seeker";
  if (suggestedBy === "student" || suggestedBy === "seeker") return viewer.role === "inspector";
  return viewer.role !== suggestedBy;
}

export function inspectionCanChatInspector(
  inspection: Inspection,
  viewer: InspectionViewer | null | undefined,
): boolean {
  if (typeof inspection.canChatInspector === "boolean") return inspection.canChatInspector;
  if (!viewer) return false;
  if (!inspection.paidAt || !inspection.chatUnlocked) return false;
  if (["cancelled", "declined", "access_declined"].includes(inspection.status)) return false;
  return viewer.role === "landlord" || viewer.role === "agent" || viewer.role === "admin";
}

export function inspectionRescheduleView(
  inspection: Inspection,
  viewer: InspectionViewer | null | undefined,
): InspectionRescheduleView {
  const pending = isPendingReschedule(inspection);
  const suggestedAt = inspection.suggestedScheduledAt;
  const viewerIsSuggester = Boolean(
    viewer && inspection.suggestedByUserId && inspection.suggestedByUserId === viewer.id,
  );
  const suggestedByLabel = suggestedByRoleLabel(inspection.suggestedByRole);
  const canSuggest = inspectionCanSuggestTime(inspection, viewer);
  const canAccept = inspectionCanAcceptSuggestedTime(inspection, viewer);
  const canChatInspector = inspectionCanChatInspector(inspection, viewer);
  const inspectorConversationId = inspection.inspectorConversationId;
  const showMessageInspector = Boolean(
    (viewer?.role === "landlord" || viewer?.role === "agent" || viewer?.role === "admin") &&
      (canChatInspector || inspectorConversationId),
  ) || Boolean(viewer?.role === "inspector" && inspectorConversationId);

  let statusCopy = "";
  if (pending) {
    statusCopy = viewerIsSuggester
      ? "Waiting for confirmation on your suggested time"
      : canAccept
        ? "A new inspection time is waiting for your confirmation"
        : `${suggestedByLabel} suggested a new inspection time`;
  } else if (inspection.rescheduleStatus === "accepted" && suggestedAt) {
    statusCopy = "The suggested inspection time was accepted";
  }

  return {
    pending,
    suggestedAt,
    suggestedWhenLabel: suggestedAt,
    suggestedByLabel,
    note: inspection.suggestedNote,
    viewerIsSuggester,
    statusCopy,
    canSuggest,
    canAccept,
    canChatInspector,
    inspectorConversationId,
    showMessageInspector,
  };
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function localDateInputValue(iso?: string): string {
  const date = iso ? new Date(iso) : new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
  if (Number.isNaN(date.getTime())) return localDateInputValue();
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function localTimeInputValue(iso?: string): string {
  const date = iso ? new Date(iso) : new Date();
  if (Number.isNaN(date.getTime())) return "14:00";
  if (!iso) return "14:00";
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function defaultSuggestTimeForm(inspection: Inspection): SuggestTimeFormValue {
  const source = inspection.suggestedScheduledAt ?? inspection.scheduledAt;
  return {
    date: localDateInputValue(source),
    time: source ? localTimeInputValue(source) : "14:00",
    note: "",
  };
}

/** Combine local date + time inputs into an ISO datetime for the API. */
export function suggestedScheduledAtFromForm(date: string, time: string): string | null {
  const datePart = date.trim();
  const timePart = time.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datePart) || !/^\d{2}:\d{2}$/.test(timePart)) return null;
  const stamp = new Date(`${datePart}T${timePart}:00`);
  if (Number.isNaN(stamp.getTime())) return null;
  return stamp.toISOString();
}

export function inboxPathForRole(
  role: Role | undefined,
): "/messages" | "/landlord/messages" | "/agent/messages" | "/inspector/messages" | "/admin/communications" {
  if (role === "landlord") return "/landlord/messages";
  if (role === "agent") return "/agent/messages";
  if (role === "inspector") return "/inspector/messages";
  if (role === "admin") return "/admin/communications";
  return "/messages";
}

export function needsAccessAttention(inspection: Inspection): boolean {
  return (
    inspection.status === "awaiting_property_authorization" &&
    (inspection.propertyAuthorizationStatus === "pending" ||
      inspection.propertyAuthorizationStatus === "reschedule_suggested" ||
      isPendingReschedule(inspection))
  );
}
