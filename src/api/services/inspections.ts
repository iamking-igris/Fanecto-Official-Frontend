/**
 * Inspections service — the ONLY module that talks to `/api/v1/inspections/*`.
 *
 * Contract: `src/api/contracts.ts` (request/list/get/quote.create/respond/pay,
 * accept/decline, suggestTime, acceptSuggestedTime, chatInspector, access.*,
 * complete, report.get, cancel are `agreed`;
 * quote.withdraw / schedule / rate / refund.start are NOT — see notes there) and
 * `docs/integration/INTEGRATION_AUDIT.md`.
 *
 * Lifecycle (backend-authoritative):
 *   request → quote(awaiting_student) → respond(accept|decline)
 *   → pay → awaiting_property_authorization → access(approve|decline)
 *   → suggest-time / accept-suggested-time → confirmed
 *   → report submit (GET/POST /{id}/report) → report_ready
 */

import { api } from "../client.ts";
import { inspectionReportPayload } from "../../lib/fanecto/inspection-report-media.ts";
import type { ConversationDto } from "./messaging.ts";
import type {
  Inspection,
  InspectionPayoutStatus,
  InspectionQuote,
  InspectionQuoteStatus,
  InspectionReport,
  InspectionReportStatus,
  InspectionRescheduleStatus,
  InspectionStatus,
  PropertyAuthorizationStatus,
  RefundStatus,
} from "@/lib/fanecto/types";

// --- Backend DTOs (verified against app/api/v1/endpoints/inspections.py) ---

export interface QuoteDto {
  id: string;
  inspection_id: string;
  inspection_fee: number;
  transport_fee: number;
  other_fee: number;
  total_payable: number;
  fanecto_share: number;
  inspector_share: number;
  scheduled_at: string;
  status: string;
  note: string | null;
  version: number;
  created_at: string;
}

export interface InspectionDto {
  id: string;
  property_id: string;
  seeker_id: string;
  inspector_id: string;
  status: string;
  fee_total: number;
  scheduled_at: string | null;
  chat_unlocked: boolean;
  property_authorization_status: string;
  client_rating?: number | null;
  report_status: string;
  payout_status: string;
  paid_at: string | null;
  created_at: string;
  refund_status?: string | null;
  cancelled?: boolean;
  can_cancel?: boolean;
  full_refund_if_cancelled?: boolean;
  refund_eligible?: boolean;
  refund_amount?: number;
  cancelled_at?: string | null;
  cancellation_reason?: string | null;
  conversation_id?: string | null;
  suggested_scheduled_at?: string | null;
  suggested_date?: string | null;
  suggested_time?: string | null;
  suggested_by_user_id?: string | null;
  suggested_by_role?: string | null;
  suggested_note?: string | null;
  reschedule_status?: string | null;
  can_suggest_time?: boolean;
  can_accept_suggested_time?: boolean;
  can_chat_inspector?: boolean;
  inspector_conversation_id?: string | null;
  latest_quote?: QuoteDto | null;
  property_summary?: {
    id: string;
    title: string;
    area: string;
    city: string;
    cover_url?: string | null;
    listing_available: boolean;
  } | null;
  seeker_name?: string | null;
  inspector_name?: string | null;
}

export interface ReportResponseDto {
  report_id: string;
  inspection_id: string;
  body: InspectionReport;
  submitted_at: string;
  status: string;
}

export interface QuotePayResponseDto {
  payment_id: string;
  checkout_url?: string | null;
  reference?: string;
  status: string;
  amount: number;
  provider: string | null;
  note?: string;
}

// --- Mapping ---------------------------------------------------------------

const INSPECTION_STATUSES: readonly string[] = [
  "requested",
  "payment_pending",
  "paid",
  "awaiting_confirmation",
  "awaiting_property_authorization",
  "confirmed",
  "scheduled",
  "in_progress",
  "completed",
  "report_ready",
  "settlement_pending",
  "settled",
  "declined",
  "access_declined",
  "cancelled",
  "no_show",
  "disputed",
];

const QUOTE_STATUSES: readonly string[] = [
  "draft",
  "awaiting_student",
  "accepted",
  "declined",
  "superseded",
  "payment_pending",
  "paid",
  "cancelled",
];

const RESCHEDULE_STATUSES: readonly string[] = ["none", "pending", "accepted"];

function asEnum<T extends string>(value: string, known: readonly string[], fallback: T): T {
  return (known.includes(value) ? value : fallback) as T;
}

/**
 * Backend `QuotePublic` → frontend `InspectionQuote`.
 * `propertyId`/`inspectorId`/`studentId` are not on the quote payload; pass the
 * parent inspection when available so the UI can route without inventing ids.
 */
export function toQuote(dto: QuoteDto, inspection?: InspectionDto): InspectionQuote {
  return {
    id: dto.id,
    inspectionId: dto.inspection_id,
    propertyId: inspection?.property_id ?? "",
    inspectorId: inspection?.inspector_id ?? "",
    studentId: inspection?.seeker_id ?? "",
    scheduledAt: dto.scheduled_at,
    inspectionFee: dto.inspection_fee,
    transportFee: dto.transport_fee,
    otherFee: dto.other_fee,
    totalPayable: dto.total_payable,
    fanectoShare: dto.fanecto_share,
    inspectorShare: dto.inspector_share,
    note: dto.note ?? undefined,
    status: asEnum<InspectionQuoteStatus>(dto.status, QUOTE_STATUSES, "awaiting_student"),
    version: dto.version,
    createdAt: dto.created_at,
  };
}

/** Backend `InspectionPublic` → frontend `Inspection` (report fetched separately). */
export function toInspection(dto: InspectionDto): Inspection {
  return {
    id: dto.id,
    propertyId: dto.property_id,
    seekerId: dto.seeker_id,
    inspectorId: dto.inspector_id,
    fee: dto.fee_total,
    propertySummary: dto.property_summary ? {
      id: dto.property_summary.id,
      title: dto.property_summary.title,
      area: dto.property_summary.area,
      city: dto.property_summary.city,
      images: dto.property_summary.cover_url ? [dto.property_summary.cover_url] : [],
      listingAvailable: dto.property_summary.listing_available,
    } : undefined,
    seekerName: dto.seeker_name ?? undefined,
    inspectorName: dto.inspector_name ?? undefined,
    conversationId: dto.conversation_id ?? undefined,
    latestQuoteId: dto.latest_quote?.id,
    quotedAmounts: dto.latest_quote && dto.latest_quote.total_payable === dto.fee_total
      ? { fanecto: dto.latest_quote.fanecto_share, inspector: dto.latest_quote.inspector_share }
      : undefined,
    status: asEnum<InspectionStatus>(dto.status, INSPECTION_STATUSES, "requested"),
    scheduledAt: dto.scheduled_at ?? undefined,
    paidAt: dto.paid_at ?? undefined,
    chatUnlocked: dto.chat_unlocked,
    clientRating: dto.client_rating ?? undefined,
    ratingSubmitted: dto.client_rating != null,
    reportStatus: asEnum<InspectionReportStatus>(
      dto.report_status,
      ["not_submitted", "draft", "ready"],
      "not_submitted",
    ),
    payoutStatus: asEnum<InspectionPayoutStatus>(
      dto.payout_status,
      ["not_applicable", "pending", "eligible", "processing", "paid", "failed", "on_hold"],
      "not_applicable",
    ),
    propertyAuthorizationStatus: asEnum<PropertyAuthorizationStatus>(
      dto.property_authorization_status,
      ["not_required", "pending", "approved", "declined", "reschedule_suggested"],
      "not_required",
    ),
    suggestedScheduledAt: dto.suggested_scheduled_at ?? undefined,
    suggestedDate: dto.suggested_date ?? undefined,
    suggestedTime: dto.suggested_time ?? undefined,
    suggestedByUserId: dto.suggested_by_user_id ?? undefined,
    suggestedByRole: dto.suggested_by_role ?? undefined,
    suggestedNote: dto.suggested_note ?? undefined,
    rescheduleStatus: dto.reschedule_status
      ? asEnum<InspectionRescheduleStatus>(dto.reschedule_status, RESCHEDULE_STATUSES, "none")
      : undefined,
    canSuggestTime: typeof dto.can_suggest_time === "boolean" ? dto.can_suggest_time : undefined,
    canAcceptSuggestedTime:
      typeof dto.can_accept_suggested_time === "boolean" ? dto.can_accept_suggested_time : undefined,
    canChatInspector: typeof dto.can_chat_inspector === "boolean" ? dto.can_chat_inspector : undefined,
    inspectorConversationId: dto.inspector_conversation_id ?? undefined,
    refundStatus: dto.refund_status
      ? asEnum<RefundStatus>(
          dto.refund_status,
          ["not_applicable", "eligible", "initiated", "processing", "refunded", "failed", "under_review"],
          dto.refund_status === "processed" ? "refunded" : "not_applicable",
        )
      : undefined,
    cancelled: dto.cancelled ?? dto.status === "cancelled",
    canCancel: typeof dto.can_cancel === "boolean" ? dto.can_cancel : undefined,
    fullRefundIfCancelled:
      typeof dto.full_refund_if_cancelled === "boolean" ? dto.full_refund_if_cancelled : undefined,
    refundEligible: typeof dto.refund_eligible === "boolean" ? dto.refund_eligible : undefined,
    refundAmount: typeof dto.refund_amount === "number" ? dto.refund_amount : undefined,
    cancelledAt: dto.cancelled_at ?? undefined,
    cancellationReason: dto.cancellation_reason ?? undefined,
    createdAt: dto.created_at,
  };
}

/** GET /{id}/report body → frontend InspectionReport (submitted = ready, not draft). */
export function toReport(dto: ReportResponseDto): InspectionReport {
  return {
    ...dto.body,
    evidence: Array.isArray(dto.body.evidence) ? dto.body.evidence : [],
    completedAt: dto.submitted_at,
    isDraft: false,
  };
}

// --- Operations ------------------------------------------------------------

/** POST /api/v1/inspections/requests — seeker requests an inspection. */
export function requestInspection(input: {
  property_id: string;
  inspector_id: string;
}): Promise<InspectionDto> {
  return api.post<InspectionDto>("/api/v1/inspections/requests", input);
}

/** GET /api/v1/inspections/mine — role-scoped list for the caller (auth). */
export function listMyInspections(): Promise<InspectionDto[]> {
  return api.get<InspectionDto[]>("/api/v1/inspections/mine");
}

/** GET /api/v1/inspections/{id} — single inspection (viewer-scoped). */
export function getInspection(id: string): Promise<InspectionDto> {
  return api.get<InspectionDto>(`/api/v1/inspections/${encodeURIComponent(id)}`);
}

/** POST /api/v1/inspections/quotes — inspector quotes an inspection. */
export function createQuote(input: {
  inspection_id: string;
  scheduled_at: string;
  inspection_fee: number;
  transport_fee?: number;
  other_fee?: number;
  other_label?: string;
  note?: string;
}): Promise<QuoteDto> {
  return api.post<QuoteDto>("/api/v1/inspections/quotes", input);
}

/** POST /api/v1/inspections/quotes/{id}/respond — seeker accepts/declines. */
export function respondQuote(
  quoteId: string,
  action: "accept" | "decline",
): Promise<QuoteDto> {
  return api.post<QuoteDto>(
    `/api/v1/inspections/quotes/${encodeURIComponent(quoteId)}/respond`,
    { action },
  );
}

/**
 * POST /api/v1/inspections/quotes/{id}/pay — server-side capture.
 * The backend records a mock capture while PAYMENT_PROVIDER is unset and says
 * so in `note`; this function never fabricates a success of its own.
 */
export function payQuote(quoteId: string, idempotencyKey?: string): Promise<QuotePayResponseDto> {
  return api.post<QuotePayResponseDto>(
    `/api/v1/inspections/quotes/${encodeURIComponent(quoteId)}/pay`,
    undefined,
    { query: idempotencyKey ? { idempotency_key: idempotencyKey } : undefined },
  );
}

/** POST /api/v1/inspections/{id}/access — landlord/agent decision. */
export function decideAccess(
  inspectionId: string,
  input: { decision: "approve" | "decline" | "suggest_time"; note?: string; suggested_scheduled_at?: string },
): Promise<InspectionDto> {
  return api.post<InspectionDto>(
    `/api/v1/inspections/${encodeURIComponent(inspectionId)}/access`,
    input,
  );
}

export interface SuggestTimeInput {
  suggested_scheduled_at?: string;
  suggested_date?: string;
  suggested_time?: string;
  note?: string;
  reason?: string;
}

/** POST /api/v1/inspections/{id}/suggest-time — propose or counter a visit time. */
export function suggestInspectionTime(
  inspectionId: string,
  input: SuggestTimeInput,
): Promise<InspectionDto> {
  return api.post<InspectionDto>(
    `/api/v1/inspections/${encodeURIComponent(inspectionId)}/suggest-time`,
    input,
  );
}

/** POST /api/v1/inspections/{id}/accept-suggested-time — non-suggester accepts. */
export function acceptSuggestedTime(inspectionId: string): Promise<InspectionDto> {
  return api.post<InspectionDto>(
    `/api/v1/inspections/${encodeURIComponent(inspectionId)}/accept-suggested-time`,
  );
}

/**
 * POST /api/v1/inspections/{id}/chat-inspector — landlord/agent opens or reuses
 * the dedicated manager↔inspector conversation.
 */
export function chatInspector(
  inspectionId: string,
  message?: string,
): Promise<ConversationDto> {
  const trimmed = message?.trim();
  return api.post<ConversationDto>(
    `/api/v1/inspections/${encodeURIComponent(inspectionId)}/chat-inspector`,
    trimmed ? { message: trimmed } : {},
  );
}

/** GET /api/v1/inspections/{id}/report — 404 until a report exists. */
export function getReport(inspectionId: string): Promise<ReportResponseDto> {
  return api.get<ReportResponseDto>(
    `/api/v1/inspections/${encodeURIComponent(inspectionId)}/report`,
  );
}

/** POST /api/v1/inspections/{id}/report — submit; completes the inspection. */
export function submitReport(
  inspectionId: string,
  body: InspectionReport,
): Promise<{ report_id: string; inspection_id: string; status: string }> {
  return api.post<{ report_id: string; inspection_id: string; status: string }>(
    `/api/v1/inspections/${encodeURIComponent(inspectionId)}/report`,
    { body: inspectionReportPayload(body) },
  );
}




export function startVisit(id: string): Promise<InspectionDto> {
  return api.post<InspectionDto>(`/api/v1/inspections/${encodeURIComponent(id)}/start`);
}

export function declineInquiry(id: string): Promise<InspectionDto> {
  return api.post<InspectionDto>(`/api/v1/inspections/${encodeURIComponent(id)}/decline`);
}

/** POST /api/v1/inspections/{id}/cancel — optional `{ reason }` body. */
export function cancelInspection(
  inspectionId: string,
  reason?: string,
): Promise<InspectionDto> {
  const trimmed = reason?.trim();
  return api.post<InspectionDto>(
    `/api/v1/inspections/${encodeURIComponent(inspectionId)}/cancel`,
    trimmed ? { reason: trimmed } : {},
  );
}

