/**
 * Book a physical inspection from the directory without requiring the
 * inspector to already exist in the client `users` store.
 */

import { isApiError } from "../../api/errors.ts";
import * as svcInspections from "../../api/services/inspections.ts";
import type { Inspection, User } from "./types.ts";

const CLOSED_INSPECTION_STATUSES = new Set([
  "cancelled",
  "completed",
  "report_ready",
  "settled",
  "declined",
  "access_declined",
]);

export type InspectionInquiryResult = {
  ok: boolean;
  conversationId?: string;
  inspectionId?: string;
  error?: string;
  inspection?: Inspection;
};

function apiErrorText(err: unknown, fallback: string): string {
  if (isApiError(err)) return err.message;
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

export function bookingInspectorId(
  inspectorId: string,
  inspector?: (User & { userId?: string }) | null,
): string {
  return (inspector?.userId || inspector?.id || inspectorId || "").trim();
}

export async function submitInspectionInquiry(input: {
  user: User | null;
  propertyId: string;
  inspectorId: string;
  inspector?: (User & { userId?: string }) | null;
  inspections: Inspection[];
}): Promise<InspectionInquiryResult> {
  const { user, propertyId } = input;
  const bookingId = bookingInspectorId(input.inspectorId, input.inspector);
  if (!user || (user.role !== "student" && user.role !== "seeker")) {
    return { ok: false, error: "Students and apartment seekers only." };
  }
  if (!bookingId) {
    return { ok: false, error: "Choose an inspector to continue." };
  }
  const existing = input.inspections.find(
    (ins) =>
      ins.propertyId === propertyId &&
      ins.seekerId === user.id &&
      ins.inspectorId === bookingId &&
      !CLOSED_INSPECTION_STATUSES.has(ins.status),
  );
  if (existing) {
    return { ok: true, inspectionId: existing.id, conversationId: existing.conversationId };
  }
  try {
    const dto = await svcInspections.requestInspection({
      property_id: propertyId,
      inspector_id: bookingId,
    });
    const inspection = svcInspections.toInspection(dto);
    return {
      ok: true,
      inspectionId: inspection.id,
      conversationId: inspection.conversationId,
      inspection,
    };
  } catch (err) {
    return { ok: false, error: apiErrorText(err, "Could not request an inspection.") };
  }
}
