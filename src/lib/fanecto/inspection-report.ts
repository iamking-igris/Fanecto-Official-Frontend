import type { Inspection } from "./types.ts";

const COMPLETED_STATUSES = new Set([
  "report_ready",
  "completed",
  "settlement_pending",
  "settled",
]);

/** True when a submitted inspection report should be viewable. */
export function inspectionHasReport(
  inspection: Pick<Inspection, "status" | "reportStatus" | "report">,
): boolean {
  if (inspection.reportStatus === "ready") return true;
  if (inspection.report && !inspection.report.isDraft) return true;
  return COMPLETED_STATUSES.has(inspection.status);
}
