/**
 * Payments service — the ONLY module that talks to `/api/v1/payments/*`.
 *
 * Contract: `src/api/contracts.ts` (payments.request.create/rent.pay/
 * request.pay/history are `agreed`; payouts.* are NOT — see notes there).
 *
 * The backend is authoritative for money: every amount here is read from the
 * server; nothing is computed client-side to claim a payment happened.
 */

import { api } from "../client.ts";
import type {
  InspectionPayment,
  PaymentRequest,
  PaymentStatus,
  RentalTransaction,
  RoommatePayment,
} from "@/lib/fanecto/types";

// --- Backend DTOs (verified against app/api/v1/endpoints/payments.py) -----

export interface RentRequestDto {
  id: string;
  property_id: string;
  from_user_id: string;
  to_user_id: string;
  annual_rent: number;
  fanecto_fee?: number;
  total_payable: number;
  conversation_id?: string;
  property_title?: string;
  provider_name?: string;
  tenant_name?: string;
  deposit?: number;
  net_rent?: number;
  management_participant?: boolean;
  agent_commission?: number;
  months?: number;
  renewal_of?: string;
  accepted_at?: string;
  reserved_until?: string;
  checkout_reference?: string;
  checkout_mode?: PaymentRequest["checkoutMode"];
  test?: boolean;
  status: string;
  period_start: string;
  period_end: string;
  due_date: string;
  notes?: string | null;
  payment_id?: string | null;
  created_at: string;
  paid_at?: string | null;
}

export interface PaymentDto {
  id: string;
  kind: string;
  amount: number;
  status: string;
  provider?: string | null;
  test?: boolean;
  inspector_id?: string | null;
  quote_id?: string | null;
  inspection_id?: string | null;
  property_id?: string | null;
  fanecto_fee?: number;
  payer_id: string;
  provider_reference?: string | null;
  inspector_share: number;
  roommate_connection_id?: string | null;
  created_at: string;
}

export type RentRequestCreateInput = {
  property_id: string;
  to_user_id: string;
  annual_rent: number;
  period_start: string;
  conversation_id: string;
  deposit: number;
  renewal_of?: string;
  due_date: string;
  notes?: string;
} & ({ months: number; period_end?: never } | { period_end: string; months?: never });

export interface RentPayResponseDto {
  payment_id?: string;
  checkout_url?: string;
  status: string;
  amount?: number;
  provider?: string | null;
}

// --- Mapping ---------------------------------------------------------------

const REQUEST_STATUSES: readonly string[] = [
  "awaiting_acceptance",
  "awaiting_payment",
  "paid",
  "cancelled",
  "declined",
  "expired",
  "refunded",
  "review_required",
  "superseded",
];
const PAYMENT_STATUSES: readonly string[] = [
  "initiated",
  "processing",
  "disputed",
  "settlement_pending",
  "captured",
  "settled",
  "failed",
  "refunded",
  "cancelled",
];

/** Backend `RentRequestOut` → frontend `PaymentRequest`. */
export function toPaymentRequest(dto: RentRequestDto): PaymentRequest {
  return {
    id: dto.id,
    propertyId: dto.property_id,
    fromUserId: dto.from_user_id,
    toUserId: dto.to_user_id,
    periodStart: dto.period_start,
    periodEnd: dto.period_end,
    annualRent: dto.annual_rent,
    fanectoFee: dto.fanecto_fee ?? 0,
    totalPayable: dto.total_payable,
    conversationId: dto.conversation_id,
    propertyTitle: dto.property_title,
    providerName: dto.provider_name,
    tenantName: dto.tenant_name,
    deposit: dto.deposit ?? 0,
    netRent: dto.net_rent,
    managementParticipant: dto.management_participant,
    agentCommission: dto.agent_commission,
    months: dto.months,
    renewalOf: dto.renewal_of,
    acceptedAt: dto.accepted_at,
    reservedUntil: dto.reserved_until,
    reference: dto.checkout_reference,
    checkoutMode: dto.checkout_mode ?? "disabled",
    test: !!dto.test,
    notes: dto.notes ?? undefined,
    dueDate: dto.due_date,
    status: (REQUEST_STATUSES.includes(dto.status)
      ? dto.status
      : "cancelled") as PaymentRequest["status"],
    createdAt: dto.created_at,
    paidAt: dto.paid_at ?? undefined,
    paymentId: dto.payment_id ?? undefined,
  };
}

/**
 * Backend `PaymentOut` → the frontend's Payment union.
 * Fields the backend does not carry (landlordId, agentId, gross rent split for
 * rentals) fall back to neutral values — the union's discriminating `kind` and
 * every money/status field still come from the server.
 */
export function toPayment(
  dto: PaymentDto,
): RentalTransaction | InspectionPayment | RoommatePayment {
  const status =
    ["review_required", "refund_pending"].includes(dto.status)
      ? "disputed"
      : ((PAYMENT_STATUSES.includes(dto.status)
          ? dto.status
          : "initiated") as PaymentStatus);
  const reference = dto.provider_reference ?? dto.id;
  if (dto.kind === "inspection") {
    return {
      id: dto.id,
      kind: "inspection",
      inspectionId: dto.inspection_id ?? "",
      payerId: dto.payer_id,
      inspectorId: dto.inspector_id ?? "",
      quoteId: dto.quote_id ?? undefined,
      test: dto.test ?? (dto.provider === "mock" || dto.provider === "paystack_test"),
      amount: dto.amount,
      fanectoShare: dto.fanecto_fee ?? 0,
      inspectorShare: dto.inspector_share,
      status,
      createdAt: dto.created_at,
      reference,
    } satisfies InspectionPayment;
  }
  if (dto.kind === "roommate") {
    return {
      id: dto.id,
      kind: "roommate",
      connectionId: dto.roommate_connection_id ?? "",
      test: dto.test ?? (dto.provider === "mock" || dto.provider === "paystack_test"),
      payerId: dto.payer_id,
      amount: dto.amount,
      status,
      createdAt: dto.created_at,
      reference,
    } satisfies RoommatePayment;
  }
  return {
    id: dto.id,
    kind: "rental",
    propertyId: dto.property_id ?? "",
    payerId: dto.payer_id,
    landlordId: "", // not on the payment payload; never invented
    grossRent: dto.amount, // charged total, including any refundable deposit
    test: dto.test ?? (dto.provider === "mock" || dto.provider === "paystack_test"),
    fanectoFee: dto.fanecto_fee ?? 0,
    status,
    createdAt: dto.created_at,
    reference,
  } satisfies RentalTransaction;
}

// --- Operations ------------------------------------------------------------

/** GET /api/v1/payments/rent-requests — rent requests involving the caller (auth). */
export function listRentRequests(): Promise<RentRequestDto[]> {
  return api.get<RentRequestDto[]>("/api/v1/payments/rent-requests");
}

/** POST /api/v1/payments/rent-requests — landlord/agent requests rent. */
export function createRentRequest(
  input: RentRequestCreateInput,
): Promise<RentRequestDto> {
  return api.post<RentRequestDto>("/api/v1/payments/rent-requests", input);
}

/** POST /api/v1/payments/rent-requests/{id}/pay — seeker pays (server-verified). */
export function payRentRequest(requestId: string): Promise<RentPayResponseDto> {
  return api.post<RentPayResponseDto>(
    `/api/v1/payments/rent-requests/${encodeURIComponent(requestId)}/pay`,
  );
}

/** GET /api/v1/payments/history — the caller's payment rows (auth). */
export function listPaymentHistory(): Promise<PaymentDto[]> {
  return api.get<PaymentDto[]>("/api/v1/payments/history");
}

export function respondRent(
  id: string,
  action: "accept" | "decline" | "withdraw",
) {
  return api.post<RentRequestDto>(
    "/api/v1/payments/rent-requests/" + encodeURIComponent(id) + "/respond",
    { action },
  );
}
export function verifyRent(reference: string) {
  return api.post<RentPayResponseDto>(
    "/api/v1/payments/rent-checkout/" +
      encodeURIComponent(reference) +
      "/verify",
  );
}


export type CheckoutConfig = { mode: "mock" | "paystack_test" | "paystack" | "disabled"; roommate_connection_fee: number; include_test_history?: boolean };

export function getCheckoutConfig() {
  return api.get<CheckoutConfig>("/api/v1/payments/config");
}

export function verifyCheckout(reference: string) {
  return api.post<RentPayResponseDto>("/api/v1/payments/checkout/" + encodeURIComponent(reference) + "/verify");
}

/** Navigate only to the server-provided, HTTPS Paystack host. */
export function redirectCheckout(url: string) {
  if (new URL(url).origin !== "https://checkout.paystack.com") throw new Error("Invalid checkout URL");
  window.location.assign(url);
}
