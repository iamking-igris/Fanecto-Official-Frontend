/**
 * Pure transition guards for the inspection lifecycle.
 * Store actions must call these and return { ok:false, error } instead of mutating invalidly.
 */

import type {
  Inspection,
  InspectionQuote,
  InspectionStatus,
  Property,
  User,
} from "./types";

export const INSPECTION_CANCELLABLE: readonly InspectionStatus[] = [
  "requested",
  "payment_pending",
  "paid",
  "awaiting_confirmation",
  "awaiting_property_authorization",
  "confirmed",
  "scheduled",
  "in_progress",
] as const;

const TERMINAL: readonly InspectionStatus[] = [
  "cancelled",
  "declined",
  "access_declined",
  "completed",
  "report_ready",
  "settled",
  "settlement_pending",
  "no_show",
  "disputed",
] as const;

export type GuardResult = { ok: true } | { ok: false; reason: string };

export function canCancelInspection(inspection: Inspection): GuardResult {
  if (inspection.status === "cancelled") {
    return { ok: false, reason: "Already cancelled." };
  }
  if (typeof inspection.canCancel === "boolean") {
    return inspection.canCancel
      ? { ok: true }
      : { ok: false, reason: "This inspection can't be cancelled." };
  }
  if (
    inspection.status === "completed" ||
    inspection.status === "report_ready" ||
    inspection.status === "settled" ||
    inspection.status === "settlement_pending"
  ) {
    return {
      ok: false,
      reason: "This inspection is already completed. Use Help & support if there's a problem.",
    };
  }
  if (inspection.reportStatus === "ready") {
    return { ok: false, reason: "This inspection can't be cancelled." };
  }
  if (!INSPECTION_CANCELLABLE.includes(inspection.status)) {
    return { ok: false, reason: "This inspection can't be cancelled." };
  }
  return { ok: true };
}

export function canCreateQuote(inspection: Inspection): GuardResult {
  if (inspection.paidAt) {
    return { ok: false, reason: "This inspection can't take a new payment request." };
  }
  if (TERMINAL.includes(inspection.status) || inspection.status === "in_progress") {
    return { ok: false, reason: "This inspection can't take a new payment request." };
  }
  if (inspection.status !== "requested" && inspection.status !== "payment_pending") {
    // Also allow awaiting_confirmation (legacy seed)
    if (inspection.status !== "awaiting_confirmation") {
      return { ok: false, reason: "This inspection can't take a new payment request." };
    }
  }
  return { ok: true };
}

export function canPayQuote(
  quote: InspectionQuote,
  inspection: Inspection,
  latestAcceptedQuote: InspectionQuote | undefined,
  hasCapturedPayment: boolean,
): GuardResult {
  if (quote.status !== "accepted") {
    return { ok: false, reason: "Accept the quote before paying." };
  }
  if (!latestAcceptedQuote || latestAcceptedQuote.id !== quote.id) {
    return { ok: false, reason: "This request was replaced. Open the latest one." };
  }
  if (TERMINAL.includes(inspection.status) || inspection.status === "cancelled") {
    return { ok: false, reason: "This inspection is no longer payable." };
  }
  if (hasCapturedPayment) {
    return { ok: false, reason: "Already paid for this inspection." };
  }
  return { ok: true };
}

export function canDecideAccess(
  inspection: Inspection,
  actor: User,
  property: Property | undefined,
  hasCapturedPayment: boolean,
): GuardResult {
  if (!property) return { ok: false, reason: "Property not found." };
  if (inspection.status !== "awaiting_property_authorization") {
    return { ok: false, reason: "Access decision isn't needed for this inspection." };
  }
  const auth = inspection.propertyAuthorizationStatus;
  if (auth !== "pending" && auth !== "reschedule_suggested") {
    return { ok: false, reason: "Access has already been decided." };
  }
  if (!hasCapturedPayment) {
    return { ok: false, reason: "Payment must be captured before access can be approved." };
  }
  const allowed =
    actor.id === property.landlordId ||
    (property.agentId != null && actor.id === property.agentId);
  if (!allowed) {
    return { ok: false, reason: "Only the landlord or authorised agent can decide access." };
  }
  return { ok: true };
}

export function canSubmitReport(inspection: Inspection, actorId: string): GuardResult {
  if (inspection.inspectorId !== actorId) {
    return { ok: false, reason: "Only the assigned inspector can submit this report." };
  }
  if (inspection.reportStatus === "ready") {
    return { ok: false, reason: "Report already submitted." };
  }
  if (TERMINAL.includes(inspection.status) && inspection.status !== "completed") {
    if (inspection.status === "cancelled" || inspection.status === "access_declined") {
      return { ok: false, reason: "Can't submit a report for a cancelled visit." };
    }
  }
  const accessOk = inspection.propertyAuthorizationStatus === "approved";
  const statusOk =
    inspection.status === "in_progress" ||
    ((inspection.status === "confirmed" || inspection.status === "scheduled") && accessOk);
  if (!statusOk) {
    return { ok: false, reason: "Inspection isn't ready for report submission." };
  }
  return { ok: true };
}

export function canRate(inspection: Inspection, actorId: string): GuardResult {
  if (inspection.seekerId !== actorId) {
    return { ok: false, reason: "Only the client can rate this inspection." };
  }
  if (inspection.ratingSubmitted) {
    return { ok: false, reason: "You already rated this inspection." };
  }
  const okStatus = ["report_ready", "completed", "settlement_pending", "settled"];
  if (!okStatus.includes(inspection.status)) {
    return { ok: false, reason: "Rate after the report is available." };
  }
  return { ok: true };
}

export type RefundTrigger =
  | "student_cancel"
  | "inspector_cancel"
  | "inspector_decline"
  | "access_declined"
  | "property_unavailable"
  | "missed_appointment_closed";

export function refundEligibleReason(
  inspection: Inspection,
  hasCapturedPayment: boolean,
  hasSubmittedReport: boolean,
): "eligible" | "not_applicable" {
  if (!hasCapturedPayment) return "not_applicable";
  if (hasSubmittedReport) return "not_applicable";
  return "eligible";
}
