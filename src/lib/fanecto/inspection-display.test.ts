import assert from "node:assert/strict";
import test from "node:test";
import { inspectionDisplay, inspectionProperty, retainInspectionReport, pendingInspectionAccess } from "./inspection-display.ts";
import type { Inspection, InspectionQuote, InspectionReport } from "./types.ts";

const job: Inspection = {
  id: "job", propertyId: "property", seekerId: "student", inspectorId: "inspector",
  fee: 0, status: "payment_pending", chatUnlocked: false, createdAt: "2026-12-21T10:00:00Z",
  latestQuoteId: "quote",
  propertySummary: { id: "property", title: "Cozy self-con", area: "Yaba", city: "Lagos", images: [], listingAvailable: false },
};
const quote: InspectionQuote = {
  id: "quote", inspectionId: job.id, propertyId: job.propertyId, studentId: job.seekerId, inspectorId: job.inspectorId,
  scheduledAt: "2026-12-24T10:00:00Z", inspectionFee: 5000, transportFee: 0, otherFee: 0,
  totalPayable: 6000, inspectorShare: 5000, fanectoShare: 1000,
  status: "awaiting_student", version: 2, createdAt: job.createdAt,
};

test("an unpublished property remains visible in the job without the listing cache", () => {
  assert.equal(inspectionProperty(job).title, "Cozy self-con");
  assert.equal(inspectionProperty(job).listingAvailable, false);
  assert.equal(inspectionProperty({ ...job, propertySummary: undefined }).title, "Property inspection");
});
test("pending quote displays the proposed amount and date without treating it as paid", () => {
  const display = inspectionDisplay(job, [quote]);
  assert.equal(display.total, 6000);
  assert.equal(display.split?.inspector, 5000);
  assert.equal(display.when, quote.scheduledAt);
  assert.equal(display.proposed, true);
  assert.equal(job.fee, 0);
  assert.equal(inspectionDisplay(job, [{ ...quote, status: "superseded" }]).total, undefined);
  assert.equal(inspectionDisplay(job, []).total, undefined);
});
test("list refresh does not erase an already fetched report", () => {
  const report = { notes: "Visited", isDraft: false } as InspectionReport;
  const ready = { ...job, reportStatus: "ready" as const };
  assert.equal(retainInspectionReport(ready, { ...ready, report }).report, report);
  assert.equal(retainInspectionReport(ready, { ...ready, report: { ...report, isDraft: true } }).report, undefined);
});

test("dashboard shows only pending access decisions, earliest scheduled first", () => {
  const pending = { ...job, status: "awaiting_property_authorization" as const, propertyAuthorizationStatus: "pending" as const };
  const jobs = [
    { ...pending, id: "later", scheduledAt: "2026-12-25T10:00:00Z" },
    { ...pending, id: "earlier", scheduledAt: "2026-12-22T10:00:00Z" },
    { ...pending, id: "approved", propertyAuthorizationStatus: "approved" as const },
    { ...pending, id: "declined", status: "access_declined" as const },
    { ...pending, id: "suggested", propertyAuthorizationStatus: "reschedule_suggested" as const, scheduledAt: "2026-12-23T10:00:00Z" },
    job,
  ];
  assert.deepEqual(pendingInspectionAccess(jobs).map((item) => item.id), ["earlier", "suggested", "later"]);
});
