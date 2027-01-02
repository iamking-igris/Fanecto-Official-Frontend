import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import {
  buildReportPayload,
  buildResolvePayload,
  isInternalNote,
  mapDisputeDetail,
  mapDisputeList,
  mapTimelineItem,
  summarizeResolveActions,
  validateReportDraft,
  validateResolveDraft,
  visibleTimeline,
} from "./disputes.ts";

describe("dispute mappers", () => {
  it("maps list rows, counts and missing fields", () => {
    const list = mapDisputeList({
      total: 1,
      page: 0,
      counts: { open: 1 },
      items: [
        {
          id: "d1",
          type: "dispute",
          category: "payment",
          subject: "Rent not released",
          status: "open",
          priority: "high",
          opened_by: { id: "u1", name: "Ada Okoro" },
          against: { id: "u2", name: "Musa K." },
          property: { id: "p1", title: "Lekki Garden Flat" },
          amount_at_stake: 150000,
        },
      ],
    });
    assert.equal(list.counts.open, 1);
    assert.equal(list.counts.resolved, 0);
    assert.equal(list.items[0]?.openedBy?.name, "Ada Okoro");
    assert.equal(mapDisputeList(null).items.length, 0);
  });

  it("maps detail timeline and hides internal notes from parties", () => {
    const detail = mapDisputeDetail({
      id: "d1",
      subject: "Listing photos",
      description: "Photos do not match",
      evidence: ["https://cdn.example/a.jpg", { url: "https://cdn.example/b.pdf", name: "b.pdf" }],
      property: { id: "p1", title: "Lekki Garden Flat" },
      payment: { id: "pay1", title: "Rent" },
      timeline: [
        { id: "t1", kind: "message", body: "Hello", visibility: "parties", created_at: "2026-12-01" },
        { id: "t2", kind: "note", body: "Called landlord", visibility: "internal" },
      ],
    });
    assert.equal(detail.evidence[0]?.image, true);
    assert.equal(detail.evidence[1]?.image, false);
    assert.equal(detail.linked[0]?.href, "/admin/properties?id=p1");
    const note = mapTimelineItem(detail.timeline[1]);
    assert.equal(isInternalNote(note), true);
    assert.equal(visibleTimeline(detail.timeline, false).length, 1);
    assert.equal(visibleTimeline(detail.timeline, true).length, 2);
  });
});

describe("payload builders", () => {
  it("builds a report payload and validates the modal", () => {
    const draft = {
      type: "report" as const,
      category: "listing_inaccurate" as const,
      subject: "Wrong photos",
      description: "The kitchen photos are from another flat.",
      propertyId: "p1",
      evidence: ["uploads/a.jpg"],
    };
    assert.equal(validateReportDraft(draft), null);
    const payload = buildReportPayload(draft);
    assert.equal(payload.property_id, "p1");
    assert.deepEqual(payload.evidence, ["uploads/a.jpg"]);
    assert.equal(validateReportDraft({ ...draft, subject: "" }), "Add a short subject.");
  });

  it("builds a resolve payload and summarises actions", () => {
    const draft = {
      outcome: "in_favour_of_opener" as const,
      summary: "Refund the tenant.",
      refundPaymentId: "pay1",
      refundAmount: 150000,
      suspendUserId: "u2",
      suspendHours: 24,
      hideReviewId: "r1",
    };
    assert.equal(validateResolveDraft(draft), null);
    const payload = buildResolvePayload(draft);
    assert.equal((payload.actions as { refund_amount: number }).refund_amount, 150000);
    assert.equal(summarizeResolveActions(draft).length >= 4, true);
    assert.equal(validateResolveDraft({ ...draft, summary: "" }), "A resolution summary is required.");
  });
});

describe("compact report entry points", () => {
  const source = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

  it("uses a labeled, touch-sized flag to open the existing report dialog", () => {
    const button = source("../../components/fanecto/report-dispute.tsx").split("export function ReportDisputeButton")[1].split("export function ReportMessageMenu")[0];
    assert.match(button, /size="icon"/);
    assert.match(button, /aria-label=\{label\}/);
    assert.match(button, /aria-haspopup="dialog"/);
    assert.match(button, /<Flag /);
    assert.match(button, /<ReportDisputeDialog /);
    assert.doesNotMatch(button, /^\s*\{label\}\s*$/m);
  });

  it("keeps one general report action per profile and retains review-specific flags", () => {
    const profileRoute = source("../../routes/people/$id.tsx");
    const provider = source("../../components/fanecto/provider-profile.tsx");
    assert.equal((profileRoute.match(/<ReportDisputeButton\b/g) || []).length, 1);
    assert.match(profileRoute, /label="Report profile"/);
    assert.doesNotMatch(provider.split("export function ProviderDetails")[1], /<ReportDisputeButton\b/);
    assert.match(provider, /label="Report review"/);
  });

  it("keeps a single inspection issue action rather than a duplicate rating flag", () => {
    const inspection = source("../../routes/inspections.tsx");
    assert.equal((inspection.match(/<ReportDisputeButton\b/g) || []).length, 1);
    assert.match(inspection, /type: "dispute",\s*category: "inspection"/);
  });
});
