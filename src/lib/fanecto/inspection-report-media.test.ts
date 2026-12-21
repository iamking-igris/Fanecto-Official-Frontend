import { test } from "node:test";
import assert from "node:assert/strict";
import { inspectionReportPayload } from "./inspection-report-media.ts";
import type { InspectionReport } from "./types.ts";

const base: InspectionReport = {
  roomsChecked: [], conditionSummary: "", utilities: "", visibleIssues: [],
  listingVsObserved: "", notes: "Visited", evidence: [], disclaimer: "",
};

test("only persistent keys are sent, not private signed preview links", () => {
  const result = inspectionReportPayload({
    ...base, evidence: ["https://storage.example/image?signature=secret"],
    evidenceKeys: ["inspection_photo/owner/photo.png"],
    videoUrl: "https://storage.example/video?signature=secret",
    videoKey: "inspection_video/owner/video.mp4",
  });
  assert.deepEqual(result.evidenceKeys, ["inspection_photo/owner/photo.png"]);
  assert.equal(result.videoKey, "inspection_video/owner/video.mp4");
  assert.deepEqual(result.evidence, []);
  assert.equal(result.videoUrl, undefined);
  assert.equal(JSON.stringify(result).includes("signature"), false);
});

test("a legacy blob preview without an uploaded key cannot be submitted", () => {
  assert.throws(() => inspectionReportPayload({ ...base, evidence: ["blob:temporary"] }));
  assert.throws(() => inspectionReportPayload({ ...base, videoUrl: "blob:temporary" }));
});

test("reports with no media can still be submitted", () => {
  assert.deepEqual(inspectionReportPayload(base), base);
});
