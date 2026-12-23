import type { Inspection, RefundStatus, Role } from "./types.ts";

function formatNaira(amount: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
}

export const INSPECTION_CANCELLABLE_STATUSES = [
  "requested",
  "payment_pending",
  "paid",
  "awaiting_confirmation",
  "awaiting_property_authorization",
  "confirmed",
  "scheduled",
  "in_progress",
] as const;

const PRE_AUTHORIZATION_PAID_STATUSES = [
  "paid",
  "awaiting_confirmation",
  "awaiting_property_authorization",
] as const;

export type CancelActorRole = Role | "seeker" | string;

export function inspectionCanCancel(inspection: Inspection): boolean {
  if (typeof inspection.canCancel === "boolean") return inspection.canCancel;
  if (inspection.reportStatus === "ready") return false;
  return (INSPECTION_CANCELLABLE_STATUSES as readonly string[]).includes(inspection.status);
}

export function inspectionFullRefundIfCancelled(inspection: Inspection): boolean {
  if (typeof inspection.fullRefundIfCancelled === "boolean") {
    return inspection.fullRefundIfCancelled;
  }
  if (!inspection.paidAt) return false;
  if (!(INSPECTION_CANCELLABLE_STATUSES as readonly string[]).includes(inspection.status)) {
    return false;
  }
  if (inspection.propertyAuthorizationStatus === "approved") return false;
  const access = inspection.propertyAuthorizationStatus;
  return (
    (PRE_AUTHORIZATION_PAID_STATUSES as readonly string[]).includes(inspection.status) ||
    access == null ||
    access === "pending" ||
    access === "reschedule_suggested" ||
    access === "not_required"
  );
}

export function inspectionPaidAmount(inspection: Inspection, capturedAmount = 0): number {
  if (typeof inspection.refundAmount === "number" && inspection.refundAmount > 0) {
    return inspection.refundAmount;
  }
  if (capturedAmount > 0) return capturedAmount;
  if (inspection.paidAt && inspection.fee > 0) return inspection.fee;
  return 0;
}

function refundRecipient(role: CancelActorRole): "you" | "the student" {
  return role === "student" || role === "seeker" ? "you" : "the student";
}

export function inspectionCancelRefundCopy(
  inspection: Inspection,
  role: CancelActorRole,
  capturedAmount = 0,
): { amountPaid: number; lines: string[] } {
  const amountPaid = inspectionPaidAmount(inspection, capturedAmount);
  const fullRefund = inspectionFullRefundIfCancelled(inspection);
  if (fullRefund && amountPaid > 0) {
    const who = refundRecipient(role);
    const receive =
      who === "you"
        ? "You will receive a full 100% refund of the amount paid."
        : "The student will receive a full 100% refund of the amount paid.";
    return {
      amountPaid,
      lines: [
        `Amount paid: ${formatNaira(amountPaid)}. Cancelling now triggers a full refund.`,
        receive,
      ],
    };
  }
  if (amountPaid > 0 || inspection.paidAt) {
    const lines = [];
    if (amountPaid > 0) lines.push(`Amount paid: ${formatNaira(amountPaid)}.`);
    lines.push(
      "Cancelling stops this inspection. There is no automatic refund after property access has been authorized.",
    );
    return { amountPaid, lines };
  }
  return {
    amountPaid: 0,
    lines: ["No payment has been captured for this inspection, so there is nothing to refund."],
  };
}

export function inspectionCancelReason(role: CancelActorRole): string {
  if (role === "landlord") return "Landlord cancelled inspection";
  if (role === "agent") return "Agent cancelled inspection";
  if (role === "inspector") return "Inspector cancelled inspection";
  if (role === "admin") return "Admin cancelled inspection";
  return "Student cancelled unfinished inspection";
}

export function refundStatusLabel(status?: RefundStatus | string | null): string {
  if (!status || status === "not_applicable") return "No refund";
  return `Refund ${status.replace(/_/g, " ")}`;
}

export function inspectionShowsRefundStatus(inspection: Inspection): boolean {
  if (!["cancelled", "access_declined", "no_show"].includes(inspection.status)) return false;
  if (inspection.refundEligible) return true;
  if (typeof inspection.refundAmount === "number" && inspection.refundAmount > 0) return true;
  return Boolean(
    inspection.refundStatus &&
      inspection.refundStatus !== "not_applicable",
  );
}
