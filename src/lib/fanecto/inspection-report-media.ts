import type { InspectionReport } from "./types.ts";

/** A report only persists private storage keys, never expiring preview URLs. */
export function inspectionReportPayload(report: InspectionReport): InspectionReport {
  const { evidence, videoUrl, photos, mediaUnavailable, ...rest } = report;
  if (evidence.length !== (rest.evidenceKeys?.length ?? 0) || Boolean(videoUrl) !== Boolean(rest.videoKey) || photos?.length) {
    throw new Error("Re-upload inspection media before submitting the report.");
  }
  return { ...rest, evidence: [] };
}

