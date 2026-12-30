/**
 * Dispute and report mappers plus payload builders.
 * Missing fields become empty values or 0 — never throw.
 */

export const DISPUTE_STATUSES = [
  "open",
  "investigating",
  "awaiting_response",
  "resolved",
  "dismissed",
] as const;

export const DISPUTE_TYPES = ["dispute", "report"] as const;

export const DISPUTE_CATEGORIES = [
  "payment",
  "inspection",
  "property",
  "behaviour",
  "fraud",
  "scam",
  "harassment",
  "listing_inaccurate",
  "other",
] as const;

export const DISPUTE_PRIORITIES = ["low", "normal", "high", "urgent"] as const;

export const DISPUTE_OUTCOMES = [
  "in_favour_of_opener",
  "in_favour_of_against",
  "split",
  "no_action",
  "dismissed",
] as const;

export type DisputeStatus = (typeof DISPUTE_STATUSES)[number];
export type DisputeType = (typeof DISPUTE_TYPES)[number];
export type DisputeCategory = (typeof DISPUTE_CATEGORIES)[number];
export type DisputePriority = (typeof DISPUTE_PRIORITIES)[number];
export type DisputeOutcome = (typeof DISPUTE_OUTCOMES)[number];

export type DisputeUserCard = {
  id: string;
  name: string;
  email: string | null;
  role: string | null;
  avatarUrl: string | null;
};

export type DisputeLinkedRecord = {
  kind: "property" | "inspection" | "payment" | "agreement" | "review" | "message";
  id: string;
  title: string;
  href: string | null;
};

export type DisputeEvidence = {
  url: string;
  name: string;
  image: boolean;
};

export type DisputeTimelineItem = {
  id: string;
  kind: "message" | "status" | "note" | "resolution";
  author: DisputeUserCard | null;
  body: string;
  visibility: "parties" | "internal";
  createdAt: string;
};

export type DisputeResolution = {
  outcome: string;
  summary: string;
  actions: Record<string, unknown>;
};

export type DisputeListItem = {
  id: string;
  type: string;
  category: string;
  subject: string;
  status: string;
  priority: string;
  openedBy: DisputeUserCard | null;
  against: DisputeUserCard | null;
  property: { id: string; title: string } | null;
  amountAtStake: number | null;
  createdAt: string;
  updatedAt: string;
  lastActivityAt: string;
  assignedTo: { id: string; name: string } | null;
};

export type DisputeCounts = {
  open: number;
  investigating: number;
  awaiting_response: number;
  resolved: number;
  dismissed: number;
};

export type DisputeList = {
  total: number;
  page: number;
  items: DisputeListItem[];
  counts: DisputeCounts;
};

export type DisputeDetail = DisputeListItem & {
  description: string;
  evidence: DisputeEvidence[];
  linked: DisputeLinkedRecord[];
  timeline: DisputeTimelineItem[];
  resolution: DisputeResolution | null;
  paymentId: string | null;
  inspectionId: string | null;
  agreementId: string | null;
  reviewId: string | null;
  messageId: string | null;
};

export type ReportDraft = {
  type: DisputeType;
  category: DisputeCategory;
  subject: string;
  description: string;
  againstUserId?: string;
  propertyId?: string;
  inspectionId?: string;
  paymentId?: string;
  agreementId?: string;
  reviewId?: string;
  messageId?: string;
  evidence?: string[];
};

export type ResolveDraft = {
  outcome: DisputeOutcome | "";
  summary: string;
  refundPaymentId?: string;
  refundAmount?: number | "";
  suspendUserId?: string;
  suspendHours?: number | "";
  banUserId?: string;
  hideReviewId?: string;
  unpublishPropertyId?: string;
};

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function asText(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return "";
}

function asNullableText(value: unknown): string | null {
  const text = asText(value);
  return text ? text : null;
}

function asCount(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.trunc(n);
}

function asNullableNumber(value: unknown): number | null {
  if (value == null || value === "") return null;
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : null;
}

export function mapDisputeUser(value: unknown): DisputeUserCard | null {
  const row = asRecord(value);
  const id = asText(row.id);
  const name = asText(row.name) || asText(row.display_name) || asText(row.email);
  if (!id && !name) return null;
  return {
    id,
    name: name || "Unknown user",
    email: asNullableText(row.email),
    role: asNullableText(row.role),
    avatarUrl: asNullableText(row.avatar_url ?? row.avatarUrl),
  };
}

function mapProperty(value: unknown): { id: string; title: string } | null {
  const row = asRecord(value);
  const id = asText(row.id);
  const title = asText(row.title);
  if (!id && !title) return null;
  return { id, title: title || "Listing" };
}

function looksLikeImage(url: string, name: string): boolean {
  return /\.(png|jpe?g|gif|webp|bmp|svg)(\?|$)/i.test(url) || /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(name);
}

export function mapEvidence(value: unknown): DisputeEvidence[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (typeof item === "string") {
        const url = item.trim();
        if (!url) return null;
        return { url, name: url.split("/").pop() || "Evidence", image: looksLikeImage(url, url) };
      }
      const row = asRecord(item);
      const url = asText(row.url) || asText(row.signed_url) || asText(row.href);
      if (!url) return null;
      const name = asText(row.name) || asText(row.filename) || url.split("/").pop() || "Evidence";
      const contentType = asText(row.content_type ?? row.contentType);
      return {
        url,
        name,
        image: contentType.startsWith("image/") || looksLikeImage(url, name),
      };
    })
    .filter((item): item is DisputeEvidence => item != null);
}

function linkedHref(kind: DisputeLinkedRecord["kind"], id: string, admin: boolean): string | null {
  if (!id) return null;
  const encoded = encodeURIComponent(id);
  if (admin) {
    if (kind === "property") return `/admin/properties?id=${encoded}`;
    if (kind === "inspection") return `/admin/inspections?id=${encoded}`;
    if (kind === "payment") return `/admin/payments?id=${encoded}`;
    if (kind === "agreement") return `/admin/agreements/${encoded}`;
    if (kind === "review") return `/admin/reviews`;
    if (kind === "message") return `/admin/communications`;
  }
  if (kind === "property") return `/properties/${encoded}`;
  if (kind === "inspection") return `/inspections?id=${encoded}`;
  if (kind === "payment") return `/payments`;
  if (kind === "agreement") return `/landlord/agreements/${encoded}`;
  return null;
}

function mapLinkedRecord(
  kind: DisputeLinkedRecord["kind"],
  value: unknown,
  admin: boolean,
): DisputeLinkedRecord | null {
  if (value == null) return null;
  if (typeof value === "string") {
    const id = value.trim();
    if (!id) return null;
    return { kind, id, title: kind, href: linkedHref(kind, id, admin) };
  }
  const row = asRecord(value);
  const id = asText(row.id);
  if (!id && !asText(row.title) && !asText(row.subject)) return null;
  const title =
    asText(row.title) ||
    asText(row.subject) ||
    asText(row.property_title) ||
    asText(row.reference) ||
    kind;
  return { kind, id, title, href: linkedHref(kind, id, admin) };
}

export function mapDisputeListItem(raw: unknown): DisputeListItem {
  const row = asRecord(raw);
  return {
    id: asText(row.id),
    type: asText(row.type) || "report",
    category: asText(row.category) || "other",
    subject: asText(row.subject) || "Untitled",
    status: asText(row.status) || "open",
    priority: asText(row.priority) || "normal",
    openedBy: mapDisputeUser(row.opened_by ?? row.openedBy),
    against: mapDisputeUser(row.against),
    property: mapProperty(row.property),
    amountAtStake: asNullableNumber(row.amount_at_stake ?? row.amountAtStake),
    createdAt: asText(row.created_at ?? row.createdAt),
    updatedAt: asText(row.updated_at ?? row.updatedAt),
    lastActivityAt: asText(row.last_activity_at ?? row.lastActivityAt ?? row.updated_at),
    assignedTo: (() => {
      const assigned = asRecord(row.assigned_to ?? row.assignedTo);
      const id = asText(assigned.id);
      const name = asText(assigned.name);
      if (!id && !name) return null;
      return { id, name: name || "Admin" };
    })(),
  };
}

export function mapDisputeCounts(raw: unknown): DisputeCounts {
  const row = asRecord(raw);
  return {
    open: asCount(row.open),
    investigating: asCount(row.investigating),
    awaiting_response: asCount(row.awaiting_response ?? row.awaitingResponse),
    resolved: asCount(row.resolved),
    dismissed: asCount(row.dismissed),
  };
}

export function mapDisputeList(raw: unknown): DisputeList {
  const row = asRecord(raw);
  const items = (Array.isArray(row.items) ? row.items : Array.isArray(raw) ? raw : []).map(
    mapDisputeListItem,
  );
  return {
    total: asCount(row.total) || items.length,
    page: asCount(row.page),
    items,
    counts: mapDisputeCounts(row.counts),
  };
}

export function mapTimelineItem(raw: unknown, index = 0): DisputeTimelineItem {
  const row = asRecord(raw);
  const kindRaw = asText(row.kind).toLowerCase();
  const kind: DisputeTimelineItem["kind"] =
    kindRaw === "status" || kindRaw === "note" || kindRaw === "resolution" ? kindRaw : "message";
  const visibilityRaw = asText(row.visibility).toLowerCase();
  const visibility: DisputeTimelineItem["visibility"] =
    visibilityRaw === "internal" || kind === "note" ? "internal" : "parties";
  return {
    id: asText(row.id) || `event-${index}`,
    kind,
    author: mapDisputeUser(row.author),
    body: asText(row.body),
    visibility,
    createdAt: asText(row.created_at ?? row.createdAt),
  };
}

export function mapDisputeDetail(raw: unknown, admin = true): DisputeDetail {
  const row = asRecord(raw);
  const base = mapDisputeListItem(row);
  const linkedSource = asRecord(row.linked ?? row.linked_records ?? row.links);
  const linked = (
    [
      ["property", row.property ?? linkedSource.property],
      ["inspection", row.inspection ?? linkedSource.inspection],
      ["payment", row.payment ?? linkedSource.payment],
      ["agreement", row.agreement ?? linkedSource.agreement],
      ["review", row.review ?? linkedSource.review],
      ["message", row.message ?? linkedSource.message],
    ] as const
  )
    .map(([kind, value]) => mapLinkedRecord(kind, value, admin))
    .filter((item): item is DisputeLinkedRecord => item != null);

  const resolutionRaw = asRecord(row.resolution);
  const resolution =
    asText(resolutionRaw.outcome) || asText(resolutionRaw.summary)
      ? {
          outcome: asText(resolutionRaw.outcome),
          summary: asText(resolutionRaw.summary),
          actions: asRecord(resolutionRaw.actions),
        }
      : null;

  return {
    ...base,
    description: asText(row.description),
    evidence: mapEvidence(row.evidence),
    linked,
    timeline: (Array.isArray(row.timeline) ? row.timeline : []).map(mapTimelineItem),
    resolution,
    paymentId: asNullableText(asRecord(row.payment).id ?? row.payment_id ?? linkedSource.payment),
    inspectionId: asNullableText(asRecord(row.inspection).id ?? row.inspection_id),
    agreementId: asNullableText(asRecord(row.agreement).id ?? row.agreement_id),
    reviewId: asNullableText(asRecord(row.review).id ?? row.review_id),
    messageId: asNullableText(asRecord(row.message).id ?? row.message_id),
  };
}

export function mapMineDisputes(raw: unknown): DisputeListItem[] {
  if (Array.isArray(raw)) return raw.map(mapDisputeListItem);
  const row = asRecord(raw);
  return (Array.isArray(row.items) ? row.items : []).map(mapDisputeListItem);
}

export function isInternalNote(item: DisputeTimelineItem): boolean {
  return item.visibility === "internal" || item.kind === "note";
}

export function visibleTimeline(
  items: DisputeTimelineItem[],
  admin: boolean,
): DisputeTimelineItem[] {
  return admin ? items : items.filter((item) => !isInternalNote(item));
}

export function buildReportPayload(draft: ReportDraft): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    type: draft.type,
    category: draft.category,
    subject: draft.subject.trim(),
    description: draft.description.trim(),
    evidence: (draft.evidence ?? []).filter(Boolean),
  };
  const optional: Array<[string, string | undefined]> = [
    ["against_user_id", draft.againstUserId],
    ["property_id", draft.propertyId],
    ["inspection_id", draft.inspectionId],
    ["payment_id", draft.paymentId],
    ["agreement_id", draft.agreementId],
    ["review_id", draft.reviewId],
    ["message_id", draft.messageId],
  ];
  for (const [key, value] of optional) {
    if (value && value.trim()) payload[key] = value.trim();
  }
  return payload;
}

export function validateReportDraft(draft: ReportDraft): string | null {
  if (!draft.subject.trim()) return "Add a short subject.";
  if (draft.subject.trim().length < 3) return "Subject must be at least 3 characters.";
  if (!draft.description.trim()) return "Describe what happened.";
  if (draft.description.trim().length < 10) return "Please add a bit more detail.";
  return null;
}

export function buildResolvePayload(draft: ResolveDraft): Record<string, unknown> {
  const actions: Record<string, unknown> = {};
  if (draft.refundPaymentId && draft.refundAmount !== "" && draft.refundAmount != null) {
    actions.refund_payment_id = draft.refundPaymentId;
    actions.refund_amount = Number(draft.refundAmount) || 0;
  }
  if (draft.suspendUserId && draft.suspendHours !== "" && draft.suspendHours != null) {
    actions.suspend_user_id = draft.suspendUserId;
    actions.suspend_hours = Number(draft.suspendHours) || 0;
  }
  if (draft.banUserId) actions.ban_user_id = draft.banUserId;
  if (draft.hideReviewId) actions.hide_review_id = draft.hideReviewId;
  if (draft.unpublishPropertyId) actions.unpublish_property_id = draft.unpublishPropertyId;
  return {
    outcome: draft.outcome,
    summary: draft.summary.trim(),
    actions,
  };
}

export function validateResolveDraft(draft: ResolveDraft): string | null {
  if (!draft.outcome) return "Choose an outcome.";
  if (!draft.summary.trim()) return "A resolution summary is required.";
  if (draft.refundPaymentId && (draft.refundAmount === "" || Number(draft.refundAmount) <= 0)) {
    return "Enter a refund amount greater than zero.";
  }
  if (draft.suspendUserId && (draft.suspendHours === "" || Number(draft.suspendHours) <= 0)) {
    return "Enter how many hours to suspend the account.";
  }
  return null;
}

export function summarizeResolveActions(draft: ResolveDraft): string[] {
  const lines: string[] = [];
  if (draft.outcome) lines.push(`Outcome: ${draft.outcome.replace(/_/g, " ")}`);
  if (draft.summary.trim()) lines.push(`Summary: ${draft.summary.trim()}`);
  if (draft.refundPaymentId) {
    lines.push(`Refund ₦${Number(draft.refundAmount) || 0} on payment ${draft.refundPaymentId}`);
  }
  if (draft.suspendUserId) {
    lines.push(`Suspend user ${draft.suspendUserId} for ${Number(draft.suspendHours) || 0} hours`);
  }
  if (draft.banUserId) lines.push(`Ban user ${draft.banUserId}`);
  if (draft.hideReviewId) lines.push(`Hide review ${draft.hideReviewId}`);
  if (draft.unpublishPropertyId) lines.push(`Unpublish listing ${draft.unpublishPropertyId}`);
  return lines;
}

export function humanizeDisputeLabel(value: string): string {
  return value.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}
