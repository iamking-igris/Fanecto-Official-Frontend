import { compareTimestamps } from './safe-order.ts';
import { needsAccessAttention } from "./inspection-reschedule.ts";
import type { Inspection, InspectionPropertySummary, InspectionQuote, Property } from "./types.ts";

/** Job context is independent from the public (and possibly paginated) listings feed. */
export function inspectionProperty(job: Inspection, cached?: Property): InspectionPropertySummary {
  if (job.propertySummary) return job.propertySummary;
  return {
    id: job.propertyId,
    title: cached?.title || "Property inspection",
    area: cached?.area ?? "",
    city: cached?.city ?? "",
    images: cached?.images ?? [],
    listingAvailable: cached?.status === "published",
  };
}

export function inspectionDisplay(job: Inspection, quotes: InspectionQuote[]) {
  const latest = job.latestQuoteId
    ? quotes.find((quote) => quote.id === job.latestQuoteId)
    : quotes.filter((quote) => quote.inspectionId === job.id)
        .sort((a, b) => (b.version ?? 0) - (a.version ?? 0) || compareTimestamps(a.createdAt, b.createdAt, 'desc'))[0];
  const quote = latest && ["awaiting_student", "accepted", "payment_pending", "paid"].includes(latest.status)
    ? latest : undefined;
  return {
    quote,
    total: job.fee > 0 ? job.fee : quote?.totalPayable,
    split: job.quotedAmounts ?? (quote ? { fanecto: quote.fanectoShare, inspector: quote.inspectorShare } : undefined),
    when: job.scheduledAt ?? quote?.scheduledAt,
    proposed: !job.scheduledAt && !!quote?.scheduledAt,
  };
}

/** Preserve a locally saved draft/loaded report when the summary list refreshes. */
export function retainInspectionReport(job: Inspection, previous?: Inspection): Inspection {
  const report = previous?.report;
  if (!report) return job;
  if (job.reportStatus === "ready" && !report.isDraft) return { ...job, report };
  if (job.reportStatus !== "ready" && report.isDraft) return { ...job, report };
  return job;
}

/** Access requests still waiting on a landlord/agent decision, including a suggested time. */
export function pendingInspectionAccess(jobs: Inspection[]): Inspection[] {
  return jobs.filter(needsAccessAttention).sort((a, b) => compareTimestamps(a.scheduledAt, b.scheduledAt) ||
    compareTimestamps(a.createdAt, b.createdAt, 'desc'));
}
