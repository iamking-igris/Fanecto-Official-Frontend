import { createWithEqualityFn } from "zustand/traditional";
import { persist } from "zustand/middleware";
import { shallow } from "zustand/shallow";
// NOTE (Phase 3 — demo data removal): the seeded records that used to be
// imported from ./data/* are gone from application state. `seed()` below now
// returns EMPTY collections, so every list in the UI renders its honest empty
// state until the FastAPI backend supplies real records. The data/ modules
// remain in the repo only as reusable test fixtures; nothing in `src/` may
// import them into the store again.
import { detectCircumvention, inspectionSplit, rentalFee } from "./format";
import { isConversationUnread } from "./unread.ts";
import { clearAccessToken } from "../../api/session.ts";
import { isApiError } from "../../api/errors.ts";
import * as svcProperties from "../../api/services/properties.ts";
import * as svcInspections from "../../api/services/inspections.ts";
import * as svcMessaging from "../../api/services/messaging.ts";
import * as svcRoommates from "../../api/services/roommates.ts";
import * as svcPayments from "../../api/services/payments.ts";
import * as svcNotifications from "../../api/services/notifications.ts";
import * as svcSupport from "../../api/services/support.ts";
import * as svcAdmin from "../../api/services/admin.ts";
import * as svcAuth from "../../api/services/auth.ts";
import * as svcUploads from "../../api/services/uploads.ts";
import { computeInspectionFees } from "./inspection-finance";
import {
  canCancelInspection,
  canCreateQuote,
  canDecideAccess,
  canPayQuote,
  canRate,
  canSubmitReport,
  refundEligibleReason,
} from "./inspection-guards";
import {
  ACTIVE_SLOT_STATUSES,
  MAX_LINE_ITEM,
  MIN_INSPECTION_FEE,
  MIN_LEAD_HOURS,
  SLOT_OVERLAP_HOURS,
} from "./inspection-quote-rules";
import { ROOMMATE_CONNECTION_FEE } from "./constants";
import {
  canAccessRoommateChat,
  getActiveRoommateConnection,
  hasActiveRoommateReservation,
  isRoommateListingAvailableForConnection,
} from "./roommate-logic";
import type { DayAvailability, DayKey, InspectorAvailabilityConfig } from "./types";
import { canOpenAvailability, resolveAvailability } from "./inspector-availability";
import type { SupportTicket,
  AgentAgreement,
  Authorization,
  AppNotification,
  AuditLog,
  ChatMessage,
  Conversation,
  Inspection,
  Payment,
  Property,
  Review,
  ReviewTarget,
  RoommateConnection,
  RoommateListing,
  User,
  UserReport,
  AvailabilityChange,
  PaymentRequest,
  Tenancy,
  RentObligation,
  PayoutAccount,
  PayoutConsentRecord,
  InspectionQuote,
  InspectionRefund,
  VerificationRecord,
  VerificationStatus,
  Suspension,
} from "./types";
import { INSPECTION_DISCLAIMER } from "./types";

export type ReviewPrompt = {
  id: string;
  reviewerId: string;
  targetUserId: string;
  targetRole: ReviewTarget;
  interactionId: string;
  interactionType: "rental" | "inspection";
  title: string;
};

// --- Backend loader state ---------------------------------------------------
//
// Each collection the FastAPI backend owns has a loader entry so routes can
// render the honest three-state UI (loading / error / empty) instead of
// mistaking "not fetched yet" for "there is no data".

/** Which server-backed collection a loader refers to. */
export type LoaderKey =
  | "properties"
  | "saved"
  | "myProperties"
  | "inspections"
  | "conversations"
  | "messages"
  | "notifications"
  | "roommates"
  | "connections"
  | "rentRequests"
  | "payments"
  | "tickets"
  | "users";

export interface LoaderState {
  loading: boolean;
  loaded: boolean;
  /** User-safe error copy from the API layer; null when the last load succeeded. */
  error: string | null;
}

export function idleLoader(): LoaderState {
  return { loading: false, loaded: false, error: null };
}

function idleLoaders(): Record<LoaderKey, LoaderState> {
  return {
    properties: idleLoader(),
    saved: idleLoader(),
    myProperties: idleLoader(),
    inspections: idleLoader(),
    conversations: idleLoader(),
    messages: idleLoader(),
    notifications: idleLoader(),
    roommates: idleLoader(),
    connections: idleLoader(),
    rentRequests: idleLoader(),
    payments: idleLoader(),
    tickets: idleLoader(),
    users: idleLoader(),
  };
}

/** Union merge: server rows (authoritative for their ids) first, then leftovers. */
function mergeServerRows<T extends { id: string }>(existing: T[], incoming: T[]): T[] {
  const incomingIds = new Set(incoming.map((row) => row.id));
  const leftovers = existing.filter((row) => !incomingIds.has(row.id));
  return [...incoming, ...leftovers];
}

/** User-safe failure copy for store actions (ApiError messages are already safe). */
function apiErrorText(err: unknown, fallback = "Request failed."): string {
  if (isApiError(err)) return err.message;
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

type FanectoStore = FanectoState & FanectoActions;

/**
 * Shared loader runner: marks `loaders[key]`, awaits `load` (which merges the
 * server rows into its collection), then records loaded/error. Never throws —
 * failures land in `loaders[key].error` as user-safe copy. A load already in
 * flight is not restarted unless `force` is set.
 */
async function runLoader(
  set: (partial: Partial<FanectoStore> | ((s: FanectoStore) => Partial<FanectoStore>)) => void,
  get: () => FanectoStore,
  key: LoaderKey,
  opts: { force?: boolean } | undefined,
  load: () => Promise<void>,
): Promise<void> {
  const current = get().loaders[key];
  if (current.loading) return;
  if (current.loaded && !opts?.force) return;
  set((s) => ({ loaders: { ...s.loaders, [key]: { loading: true, loaded: current.loaded, error: null } } }));
  try {
    await load();
    set((s) => ({ loaders: { ...s.loaders, [key]: { loading: false, loaded: true, error: null } } }));
  } catch (err) {
    set((s) => ({
      loaders: { ...s.loaders, [key]: { loading: false, loaded: current.loaded, error: apiErrorText(err) } },
    }));
  }
}

/**
 * Client-only flags that live on `User` but are not in the backend's
 * `UserPublic`. When a server row refreshes the same user these must survive,
 * otherwise every refresh would reset dismissals and tour state.
 */
function pickLocalFlags(u: User): Partial<User> {
  return {
    ...(u.onboardingGuideDismissed !== undefined && {
      onboardingGuideDismissed: u.onboardingGuideDismissed,
    }),
    ...(u.welcomeSeen !== undefined && { welcomeSeen: u.welcomeSeen }),
    ...(u.tourCompleted !== undefined && { tourCompleted: u.tourCompleted }),
    ...(u.onboardingCardDismissed !== undefined && {
      onboardingCardDismissed: u.onboardingCardDismissed,
    }),
    ...(u.identitySubmittedAt !== undefined && { identitySubmittedAt: u.identitySubmittedAt }),
    ...(u.identityReviewNote !== undefined && { identityReviewNote: u.identityReviewNote }),
    ...(u.availability !== undefined && { availability: u.availability }),
    ...(u.notificationPreferences !== undefined && {
      notificationPreferences: u.notificationPreferences,
    }),
    ...(u.payoutAccountId !== undefined && { payoutAccountId: u.payoutAccountId }),
  };
}

interface FanectoState {
  users: User[];
  properties: Property[];
  inspections: Inspection[];
  payments: Payment[];
  roommateListings: RoommateListing[];
  roommateConnections: RoommateConnection[];
  agreements: AgentAgreement[];
  authorizations: Authorization[];
  conversations: Conversation[];
  messages: ChatMessage[];
  reviews: Review[];
  reviewPrompts: ReviewPrompt[];
  notifications: AppNotification[];
  reports: UserReport[];
  suspensions: Suspension[];
  auditLogs: AuditLog[];
  verifications: VerificationRecord[];
  sessionUserId: string | null;
  savedIds: string[];
  dismissedPrompts: string[];
  listingDraft: Partial<Property> | null;
  availabilityChanges: AvailabilityChange[];
  paymentRequests: PaymentRequest[];
  tenancies: Tenancy[];
  rentObligations: RentObligation[];
  payoutAccounts: PayoutAccount[];
  payoutConsents: PayoutConsentRecord[];
  inspectionQuotes: InspectionQuote[];
  inspectionRefunds: InspectionRefund[];
  payouts: import("./types").Payout[];
  supportTickets: SupportTicket[];
  /** Fetch status per server-backed collection (loading / loaded / error). */
  loaders: Record<LoaderKey, LoaderState>;
}

interface FanectoActions {
  currentUser: () => User | null;
  signIn: (userId: string) => void;
  /**
   * Adopt a server-authenticated user (from register/login//me): upsert the
   * backend profile into `users` and point the session at it. The backend
   * response is the only source of truth for identity — never constructed
   * client-side.
   */
  setSessionUser: (user: User) => void;
  // ── Server-backed collection loaders ──────────────────────────────────
  loadProperties: (opts?: { force?: boolean }) => Promise<void>;
  loadSaved: (opts?: { force?: boolean }) => Promise<void>;
  loadMyProperties: (opts?: { force?: boolean }) => Promise<void>;
  loadInspections: (opts?: { force?: boolean }) => Promise<void>;
  loadConversations: (opts?: { force?: boolean }) => Promise<void>;
  loadMessages: (conversationId: string, opts?: { force?: boolean }) => Promise<void>;
  loadNotifications: (opts?: { force?: boolean }) => Promise<void>;
  loadRoommates: (opts?: { force?: boolean }) => Promise<void>;
  loadConnections: (opts?: { force?: boolean }) => Promise<void>;
  loadRentRequests: (opts?: { force?: boolean }) => Promise<void>;
  loadPayments: (opts?: { force?: boolean }) => Promise<void>;
  loadTickets: (opts?: { force?: boolean }) => Promise<void>;
  loadUsers: (opts?: { force?: boolean }) => Promise<void>;
  submitIdentityVerification: (input: {
    documentLabel: string;
    file: File;
  }) => Promise<{ ok: boolean; error?: string }>;
  markWelcomeSeen: () => void;
  markTourCompleted: () => void;
  dismissOnboardingCard: () => void;
  signOut: () => void;
  updateCurrentUser: (
    patch: Partial<User>,
  ) => Promise<{ ok: boolean; error?: string; unsupported?: string[] }>;
  /** Uploads an avatar through the presigned pipeline and links it to the profile. */
  uploadAvatar: (file: File) => Promise<{ ok: boolean; error?: string }>;
  /** Presign → PUT a listing photo; returns the object_key for attach. */
  uploadPropertyImage: (file: File) => Promise<{ ok: boolean; key?: string; url?: string; error?: string }>;
  saveInspectorAvailability: (
    patch: Partial<InspectorAvailabilityConfig> & { week?: InspectorAvailabilityConfig["week"] },
  ) => Promise<{ ok: boolean; error?: string }>;
  setInspectorAvailabilityStatus: (
    status: InspectorAvailabilityConfig["status"],
  ) => Promise<{ ok: boolean; error?: string }>;
  submitSupportTicket: (input: {
    category: string;
    subject: string;
    description: string;
    relatedRef?: string;
  }) => Promise<{ ok: boolean; id?: string; error?: string }>;
  toggleSave: (propertyId: string) => Promise<{ ok: boolean; error?: string }>;
  sendMessage: (conversationId: string, body: string, extras?: { attachments?: import("./types").ChatMessage["attachments"]; voiceUrl?: string; voiceDurationSec?: number; replyToId?: string }) => Promise<{ warned?: string; blocked?: boolean }>;
  markConversationRead: (conversationId: string) => void;
  startRentalConversation: (propertyId: string) => Promise<{ ok: boolean; conversationId?: string; error?: string }>;
  bookAndPayInspection: (propertyId: string, inspectorId: string) => string;
  startInspectionInquiry: (propertyId: string, inspectorId: string) => Promise<{ ok: boolean; conversationId?: string; inspectionId?: string; error?: string }>;
  scheduleInspection: (inspectionId: string, iso: string) => Promise<{ ok: boolean; error?: string }>;
  acceptInspection: (inspectionId: string) => Promise<{ ok: boolean; error?: string }>;
  declineInspection: (inspectionId: string) => Promise<{ ok: boolean; error?: string }>;
  approvePropertyAccess: (inspectionId: string) => Promise<{ ok: boolean; error?: string }>;
  declinePropertyAccess: (inspectionId: string) => Promise<{ ok: boolean; error?: string }>;
  /** Internal/shared refund starter — full lifecycle in FIX 05 */
  startRefund: (
    inspectionId: string,
    trigger:
      | "student_cancel"
      | "inspector_cancel"
      | "inspector_decline"
      | "access_declined"
      | "property_unavailable"
      | "missed_appointment_closed",
  ) => Promise<{ ok: boolean; error?: string; refundId?: string }>;
  suggestInspectionTime: (inspectionId: string, iso: string) => Promise<{ ok: boolean; error?: string }>;
  startInspection: (inspectionId: string) => Promise<{ ok: boolean; error?: string }>;
  saveInspectionReportDraft: (
    inspectionId: string,
    report: NonNullable<Inspection["report"]>,
  ) => { ok: boolean; error?: string };
  completeInspection: (
    inspectionId: string,
    report: NonNullable<Inspection["report"]>,
  ) => Promise<{ ok: boolean; error?: string }>;
  requestPayout: (inspectionId: string) => Promise<{ ok: boolean; error?: string }>;
  advancePayout: (payoutId: string, to: "paid" | "failed") => Promise<{ ok: boolean; error?: string }>;
  setInspectionStatus: (inspectionId: string, status: Inspection["status"]) => Promise<{ ok: boolean; error?: string }>;
  payRent: (propertyId: string) => Promise<{ ok: boolean; error?: string; paymentId?: string }>;
  createRoommateListing: (
    listing: Omit<RoommateListing, "id" | "createdAt" | "status" | "creatorId">,
    options?: { photos?: File[] },
  ) => Promise<{ ok: boolean; id?: string; error?: string; unsupported?: string[] }>;
  payRoommateConnection: (listingId: string) => Promise<{ ok: boolean; error?: string }>;
  updateRoommateListing: (id: string, patch: Partial<RoommateListing>) => Promise<{ ok: boolean; error?: string }>;
  setRoommateListingStatus: (id: string, status: RoommateListing["status"]) => Promise<{ ok: boolean; error?: string }>;
  acceptRoommateConnection: (connectionId: string) => Promise<{ ok: boolean; error?: string }>;
  declineRoommateConnection: (connectionId: string) => Promise<{ ok: boolean; error?: string }>;
  rateInspection: (inspectionId: string, rating: number, comment?: string) => Promise<{ ok: boolean; error?: string }>;
  submitReview: (promptId: string, rating: number, text: string) => Promise<{ ok: boolean; error?: string }>;
  dismissPrompt: (promptId: string) => void;
  submitVerification: (userId: string) => Promise<{ ok: boolean; error?: string }>;
  saveListingDraft: (draft: Partial<Property>) => void;
  publishListing: (
    input: Omit<Property, "id" | "createdAt" | "savedCount" | "status" | "inspected"> & {
      status?: Property["status"];
      /** object_keys already uploaded via the presign pipeline (listing photos). */
      imageKeys?: string[];
    },
  ) => Promise<{
    ok: boolean;
    error?: string;
    id?: string;
    attachedImages?: number;
    imageErrors?: string[];
    /** Collected fields the backend has no column for — surfaced, never silently kept. */
    unsupported?: string[];
  }>;
  updatePropertyStatus: (
    id: string,
    status: Property["status"],
  ) => Promise<{ ok: boolean; error?: string }>;
  updateAvailability: (propertyId: string, availableUnits: number, reason?: string) => Promise<{ ok: boolean; error?: string }>;
  createPaymentRequest: (input: {
    propertyId: string;
    toUserId: string;
    conversationId?: string;
    periodStart: string;
    periodEnd: string;
    annualRent: number;
    agentCommission?: number;
    notes?: string;
    dueDate: string;
  }) => Promise<{ ok: boolean; error?: string; id?: string; unsupported?: string[] }>;
  payPaymentRequest: (
    id: string,
  ) => Promise<{
    ok: boolean;
    error?: string;
    paymentId?: string;
    /** Raw server note — e.g. the backend's own "mock capture" warning. */
    note?: string;
    /** True when the server reported a mock (no real provider configured). */
    mock?: boolean;
  }>;
  markNotificationsRead: (userId: string) => Promise<{ ok: boolean; error?: string }>;
  fileReport: (report: Omit<UserReport, "id" | "createdAt" | "status">) => Promise<{ ok: boolean; error?: string }>;
  adminSetVerification: (
    userId: string,
    status: VerificationStatus,
    reason?: string,
  ) => Promise<{ ok: boolean; error?: string }>;
  adminToggleFanectoVerified: (
    userId: string,
    award: boolean,
    reason: string,
  ) => Promise<{ ok: boolean; error?: string }>;
  adminSuspend: (userId: string, reason: string) => Promise<{ ok: boolean; error?: string }>;
  adminLift: (userId: string) => Promise<{ ok: boolean; error?: string }>;
  adminResolveReport: (id: string, resolution: string, status: UserReport["status"]) => Promise<{ ok: boolean; error?: string }>;
  adminHideReview: (id: string) => Promise<{ ok: boolean; error?: string }>;
  settlePayment: (id: string) => Promise<{ ok: boolean; error?: string }>;
  upsertAgreement: (agreement: AgentAgreement) => Promise<{ ok: boolean; error?: string }>;
  draftAgreement: (
    input: Omit<
      AgentAgreement,
      "id" | "createdAt" | "history" | "version" | "landlordAccepted" | "agentAccepted" | "status"
    >,
  ) => Promise<{ ok: boolean; id?: string; error?: string }>;
  proposeAgreementChange: (id: string, userId: string, note: string, commissionValue: number) => Promise<{ ok: boolean; error?: string }>;
  acceptAgreement: (id: string, userId: string) => Promise<{ ok: boolean; error?: string }>;
  rejectAgreement: (id: string, userId: string, note: string) => Promise<{ ok: boolean; error?: string }>;
  endAgreement: (id: string, userId: string) => Promise<{ ok: boolean; error?: string }>;
  revokeAuthorization: (id: string) => Promise<{ ok: boolean; error?: string }>;
  addNotification: (n: Omit<AppNotification, "id" | "createdAt" | "read">) => void;
  audit: (action: string, target: string, reason?: string) => void;
  resetDemo: () => void;
  savePayoutAccount: (input: {
    bankName: string;
    accountNumber: string;
    accountName: string;
    resolvedAccountName?: string;
    consentText: string;
  }) => Promise<{ ok: boolean; error?: string; id?: string }>;
  dismissOnboardingGuide: () => void;
  createInspectionQuote: (input: {
    inspectionId: string;
    conversationId?: string;
    scheduledAt: string;
    inspectionFee: number;
    transportFee?: number;
    otherFee?: number;
    otherLabel?: string;
    note?: string;
  }) => Promise<{ ok: boolean; error?: string; id?: string }>;
  respondInspectionQuote: (
    quoteId: string,
    action: "accept" | "decline",
  ) => Promise<{ ok: boolean; error?: string }>;
  withdrawQuote: (quoteId: string) => { ok: boolean; error?: string };
  payInspectionQuote: (
    quoteId: string,
  ) => Promise<{
    ok: boolean;
    error?: string;
    paymentId?: string;
    /** Raw server note — e.g. the backend's own "mock capture" warning. */
    note?: string;
    /** True when the server reported a mock (no real provider configured). */
    mock?: boolean;
  }>;
  cancelInspection: (
    inspectionId: string,
    reason?: string,
    trigger?:
      | "student_cancel"
      | "inspector_cancel"
      | "property_unavailable"
      | "missed_appointment_closed",
  ) => Promise<{ ok: boolean; error?: string }>;
  advanceRefund: (
    refundId: string,
    to: "processing" | "refunded" | "failed",
  ) => Promise<{ ok: boolean; error?: string }>;
  /** Not supported server-side yet — returns an honest error. */
  markInspectionNotCompleted: (inspectionId: string) => Promise<{ ok: boolean; error?: string }>;
}

function nid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

function now() {
  return new Date().toISOString();
}

/**
 * Application state as it starts: EMPTY collections.
 *
 * Phase 3 of backend preparation removed every seeded record (users, listings,
 * inspections, payments, chats, reviews, notifications, reports, tenancies,
 * payouts…). There is no demo data behind a flag — the real records will come
 * from FastAPI once a contract is agreed (see docs/api-contracts/README.md).
 *
 * The collection KEYS stay exactly as they were so the reducers, selectors,
 * tests and UI remain untouched; they simply start with nothing to show, which
 * is what drives the honest empty states.
 *
 * Only genuinely client-local state survives: session id, saved-listing ids,
 * dismissed prompts, the in-progress listing draft and availability edits.
 */
const seed = (): FanectoState => ({
  users: [],
  properties: [],
  inspections: [],
  payments: [],
  roommateListings: [],
  roommateConnections: [],
  agreements: [],
  authorizations: [],
  conversations: [],
  messages: [],
  reviews: [],
  reviewPrompts: [],
  notifications: [],
  reports: [],
  suspensions: [],
  auditLogs: [],
  verifications: [],
  sessionUserId: null,
  savedIds: [],
  dismissedPrompts: [],
  listingDraft: null,
  availabilityChanges: [],
  paymentRequests: [],
  supportTickets: [],
  tenancies: [],
  payoutAccounts: [],
  payoutConsents: [],
  inspectionQuotes: [],
  inspectionRefunds: [],
  payouts: [],
  rentObligations: [],
  loaders: idleLoaders(),
});

export const useFanecto = createWithEqualityFn<FanectoState & FanectoActions>()(
  persist(
    (set, get) => ({
      ...seed(),
      currentUser: () => get().users.find((u) => u.id === get().sessionUserId) ?? null,
      signIn: (userId) => set({ sessionUserId: userId }),
      setSessionUser: (user) =>
        set((s) => ({
          users: s.users.some((u) => u.id === user.id)
            ? s.users.map((u) => (u.id === user.id ? { ...u, ...user } : u))
            : [...s.users, user],
          sessionUserId: user.id,
        })),
      // ── Server-backed collection loaders ────────────────────────────────
      // Each loader is API-first: rows come from the backend through the
      // service layer and are union-merged into the collection (server rows
      // win for their ids). Failures never throw — they surface as
      // `loaders[key].error` copy for the page to render.
      loadProperties: (opts) =>
        runLoader(set, get, "properties", opts, async () => {
          // Public catalog is published-only. Drop published rows the server
          // no longer returns (unpublished, rented, deleted) so search and the
          // home grid cannot keep a stale live card.
          const rows = (await svcProperties.listProperties()).map(svcProperties.toProperty);
          const ids = new Set(rows.map((row) => row.id));
          const userId = get().sessionUserId;
          set((s) => ({
            properties: mergeServerRows(
              s.properties.filter((property) => {
                if (property.status !== "published" || ids.has(property.id)) return true;
                // A caller's own live listing may sit outside this public page.
                // Everyone else's published rows that the server omitted are gone
                // (unpublished, rented, or deleted).
                return Boolean(
                  userId && (property.landlordId === userId || property.agentId === userId),
                );
              }),
              rows,
            ),
          }));
        }),
      loadSaved: (opts) =>
        runLoader(set, get, "saved", opts, async () => {
          const rows = (await svcProperties.listSavedProperties()).map(svcProperties.toProperty);
          set((s) => ({
            properties: mergeServerRows(s.properties, rows),
            // The backend's saved list is authoritative for what is saved.
            savedIds: rows.map((r) => r.id),
          }));
        }),
      loadMyProperties: (opts) =>
        runLoader(set, get, "myProperties", opts, async () => {
          const rows = (await svcProperties.listMyProperties()).map(svcProperties.toProperty);
          const userId = get().sessionUserId;
          set((s) => {
            if (!userId) return { properties: mergeServerRows(s.properties, rows) };
            // Replace this caller's listings so a soft-delete disappears.
            // Other people's published rows stay for search.
            const kept = s.properties.filter(
              (property) => property.landlordId !== userId && property.agentId !== userId,
            );
            const keptIds = new Set(rows.map((row) => row.id));
            return {
              properties: [...rows, ...kept.filter((property) => !keptIds.has(property.id))],
            };
          });
        }),
      loadInspections: (opts) =>
        runLoader(set, get, "inspections", opts, async () => {
          const dtos = await svcInspections.listMyInspections();
          const rows = dtos.map(svcInspections.toInspection);
          const quotes = dtos.flatMap((dto) =>
            dto.latest_quote ? [svcInspections.toQuote(dto.latest_quote, dto)] : [],
          );
          set((s) => ({
            inspections: mergeServerRows(s.inspections, rows),
            inspectionQuotes: mergeServerRows(s.inspectionQuotes, quotes),
          }));
        }),
      loadConversations: (opts) =>
        runLoader(set, get, "conversations", opts, async () => {
          const rows = (await svcMessaging.listConversations()).map(svcMessaging.toConversation);
          set((s) => ({ conversations: mergeServerRows(s.conversations, rows) }));
        }),
      loadMessages: (conversationId, opts) =>
        runLoader(set, get, "messages", opts, async () => {
          const rows = (await svcMessaging.listMessages(conversationId)).map(svcMessaging.toMessage);
          set((s) => ({ messages: mergeServerRows(s.messages, rows) }));
        }),
      loadNotifications: (opts) =>
        runLoader(set, get, "notifications", opts, async () => {
          const recipientId = get().sessionUserId ?? "";
          const rows = (await svcNotifications.listNotifications()).map((dto) =>
            svcNotifications.toAppNotification(dto, recipientId),
          );
          set((s) => ({ notifications: mergeServerRows(s.notifications, rows) }));
        }),
      loadRoommates: (opts) =>
        runLoader(set, get, "roommates", opts, async () => {
          // Public list is active-only. The signed-in caller also needs
          // ?mine=true so paused and closed posts show under My posts.
          const publicRows = (await svcRoommates.listListings()).map(svcRoommates.toRoommateListing);
          const mineRows = get().sessionUserId
            ? (await svcRoommates.listMyListings()).map(svcRoommates.toRoommateListing)
            : [];
          const rows = mergeServerRows(publicRows, mineRows);
          set((s) => ({ roommateListings: mergeServerRows(s.roommateListings, rows) }));
        }),
      loadConnections: (opts) =>
        runLoader(set, get, "connections", opts, async () => {
          const rows = (await svcRoommates.listMyConnections()).map(svcRoommates.toRoommateConnection);
          set((s) => ({ roommateConnections: mergeServerRows(s.roommateConnections, rows) }));
        }),
      loadRentRequests: (opts) =>
        runLoader(set, get, "rentRequests", opts, async () => {
          const rows = (await svcPayments.listRentRequests()).map(svcPayments.toPaymentRequest);
          set((s) => ({ paymentRequests: mergeServerRows(s.paymentRequests, rows) }));
        }),
      loadPayments: (opts) =>
        runLoader(set, get, "payments", opts, async () => {
          const rows = (await svcPayments.listPaymentHistory()).map(svcPayments.toPayment);
          set((s) => ({ payments: mergeServerRows(s.payments, rows) }));
        }),
      loadTickets: (opts) =>
        runLoader(set, get, "tickets", opts, async () => {
          const rows = (await svcSupport.listTickets()).map(svcSupport.toSupportTicket);
          set((s) => ({ supportTickets: mergeServerRows(s.supportTickets, rows) }));
        }),
      loadUsers: (opts) =>
        runLoader(set, get, "users", opts, async () => {
          const rows = await svcAdmin.listUsers();
          set((s) => {
            // Server rows win for their fields, but local-only flags
            // (welcomeSeen, tourCompleted, …) live only on the client and
            // must survive a refresh of the same user.
            const byId = new Map(s.users.map((u) => [u.id, u]));
            const incomingIds = new Set(rows.map((r) => r.id));
            const merged = rows.map((r) => {
              const local = byId.get(r.id);
              return local ? { ...r, ...pickLocalFlags(local) } : r;
            });
            const leftovers = s.users.filter((u) => !incomingIds.has(u.id));
            return { users: [...merged, ...leftovers] };
          });
        }),
      signOut: () => {
        // The JWT lives in the API layer; dropping the local session must drop
        // the token too, so no caller can sign out of the UI while still holding
        // usable credentials.
        clearAccessToken();
        set({ sessionUserId: null });
      },
      // Real identity submission: POST /auth/me/identity-verification sets the
      // server's verification_status to "pending" and returns the new user.
      // The local `verifications` row is a UI projection of that server state.
      submitIdentityVerification: async ({ documentLabel, file }) => {
        const user = get().currentUser();
        if (!user) return { ok: false, error: "Not signed in." };
        const label = documentLabel.trim();
        if (!label) return { ok: false, error: "Select a document type first." };
        if (!file) return { ok: false, error: "Choose a document to upload." };
        if (file.size > 8_000_000) return { ok: false, error: "That document is larger than 8 MB." };
        try {
          const uploaded = await svcUploads.uploadFile(file, "id_document", { maxBytes: 8_000_000 });
          const updated = await svcAuth.submitIdentityVerification({
            documentLabel: label,
            documentObjectKey: uploaded.object_key,
          });
          set((st) => ({
            users: st.users.map((u) =>
              u.id === user.id
                ? {
                    ...updated,
                    ...pickLocalFlags(u),
                    identitySubmittedAt: now(),
                    identityDocumentLabel: updated.identityDocumentLabel || label,
                    identityDocumentOnFile: updated.identityDocumentOnFile ?? true,
                  }
                : u,
            ),
            verifications: st.verifications.some((v) => v.userId === user.id)
              ? st.verifications.map((v) =>
                  v.userId === user.id
                    ? {
                        ...v,
                        status: updated.verificationStatus,
                        submittedAt: now(),
                        hasIdOnFile: true,
                        phoneOnFile: true,
                        reason: undefined,
                      }
                    : v,
                )
              : [
                  {
                    id: nid("ver"),
                    userId: user.id,
                    status: updated.verificationStatus,
                    submittedAt: now(),
                    hasIdOnFile: true,
                    phoneOnFile: true,
                  },
                  ...st.verifications,
                ],
          }));
          return { ok: true };
        } catch (err) {
          return {
            ok: false,
            error: apiErrorText(err, "Identity verification could not be submitted."),
          };
        }
      },
      markWelcomeSeen: () => {
        const id = get().sessionUserId;
        if (!id) return;
        set((st) => ({
          users: st.users.map((u) => (u.id === id ? { ...u, welcomeSeen: true } : u)),
        }));
      },
      markTourCompleted: () => {
        const id = get().sessionUserId;
        if (!id) return;
        set((st) => ({
          users: st.users.map((u) => (u.id === id ? { ...u, tourCompleted: true } : u)),
        }));
      },
      dismissOnboardingCard: () => {
        const id = get().sessionUserId;
        if (!id) return;
        set((st) => ({
          users: st.users.map((u) => (u.id === id ? { ...u, onboardingCardDismissed: true } : u)),
        }));
      },

      updateCurrentUser: async (patch) => {
        const id = get().sessionUserId;
        if (!id) return { ok: false, error: "Not signed in." };

        // ProfileUpdate fields go to PATCH /auth/me. Tour flags and notification
        // prefs have no server column — they stay on this device and are not
        // reported as unsupported. Anything else still is.
        const SERVER_FIELDS = [
          "firstName",
          "lastName",
          "phone",
          "displayName",
          "bio",
          "school",
          "campus",
          "area",
          "city",
          "feeRangeMin",
          "feeRangeMax",
        ] as const;
        const LOCAL_ONLY = new Set<string>([
          "notificationPreferences",
          "onboardingGuideDismissed",
          "welcomeSeen",
          "tourCompleted",
          "onboardingCardDismissed",
        ]);
        const serverPatch: Partial<User> = {};
        const localPatch: Partial<User> = {};
        const unsupported: string[] = [];
        for (const [key, value] of Object.entries(patch) as [keyof User, User[keyof User]][]) {
          if ((SERVER_FIELDS as readonly string[]).includes(key)) {
            (serverPatch as Record<string, unknown>)[key] = value;
          } else {
            (localPatch as Record<string, unknown>)[key] = value;
            if (!LOCAL_ONLY.has(key)) unsupported.push(key);
          }
        }

        const nullableText = (value: unknown): string | null => {
          if (typeof value !== "string") return null;
          const trimmed = value.trim();
          return trimmed ? trimmed : null;
        };
        const nullableFee = (value: unknown): number | null =>
          typeof value === "number" && Number.isFinite(value) ? Math.round(value) : null;

        let serverUser: User | null = null;
        if (Object.keys(serverPatch).length > 0) {
          try {
            serverUser = await svcAuth.updateMe({
              ...(serverPatch.firstName !== undefined && { firstName: serverPatch.firstName }),
              ...(serverPatch.lastName !== undefined && { lastName: serverPatch.lastName }),
              ...(serverPatch.phone !== undefined && { phone: serverPatch.phone }),
              ...(serverPatch.displayName !== undefined && { displayName: serverPatch.displayName }),
              ...("bio" in serverPatch && { bio: nullableText(serverPatch.bio) }),
              ...("school" in serverPatch && { school: nullableText(serverPatch.school) }),
              ...("campus" in serverPatch && { campus: nullableText(serverPatch.campus) }),
              ...("area" in serverPatch && { area: nullableText(serverPatch.area) }),
              ...("city" in serverPatch && { city: nullableText(serverPatch.city) }),
              ...("feeRangeMin" in serverPatch && { feeRangeMin: nullableFee(serverPatch.feeRangeMin) }),
              ...("feeRangeMax" in serverPatch && { feeRangeMax: nullableFee(serverPatch.feeRangeMax) }),
            });
          } catch (err) {
            return { ok: false, error: apiErrorText(err, "Could not save your profile.") };
          }
        }

        set((st) => ({
          users: st.users.map((u) => {
            if (u.id !== id) return u;
            // Server response wins for its fields; local-only flags merge on top.
            const next: User = serverUser ? { ...u, ...serverUser, ...pickLocalFlags(u) } : { ...u };
            Object.assign(next, localPatch);
            if (next.firstName || next.lastName) {
              next.displayName = `${next.firstName} ${next.lastName}`.trim();
            }
            if ("feeRangeMin" in patch && patch.feeRangeMin === undefined) delete next.feeRangeMin;
            if ("feeRangeMax" in patch && patch.feeRangeMax === undefined) delete next.feeRangeMax;
            return next;
          }),
        }));
        return { ok: true, unsupported };
      },

      uploadAvatar: async (file) => {
        const user = get().currentUser();
        if (!user) return { ok: false, error: "Not signed in." };
        try {
          const uploaded = await svcUploads.uploadFile(file, "avatar", { maxBytes: 8_000_000 });
          const updated = await svcAuth.updateMe({ avatarObjectKey: uploaded.object_key });
          set((st) => ({
            users: st.users.map((u) =>
              u.id === user.id ? { ...updated, ...pickLocalFlags(u) } : u,
            ),
          }));
          return { ok: true };
        } catch (err) {
          return { ok: false, error: apiErrorText(err, "Photo upload failed.") };
        }
      },

      // Listing photo: presign → PUT only. The bytes are linked to a listing
      // later via POST /properties/{id}/images (publishListing's imageKeys).
      uploadPropertyImage: async (file) => {
        const user = get().currentUser();
        if (!user) return { ok: false, error: "Sign in first." };
        if (user.role !== "landlord" && user.role !== "agent" && user.role !== "admin") {
          return { ok: false, error: "Only landlords and agents can upload listing photos." };
        }
        if (!file.type.startsWith("image/")) {
          return { ok: false, error: "Choose an image file (JPEG, PNG or WebP)." };
        }
        if (file.size > 8_000_000) {
          return { ok: false, error: `${file.name} is larger than 8 MB.` };
        }
        try {
          const uploaded = await svcUploads.uploadFile(file, "property_image", {
            maxBytes: 8_000_000,
          });
          return { ok: true, key: uploaded.object_key, url: uploaded.public_url ?? "" };
        } catch (err) {
          return { ok: false, error: apiErrorText(err, "Photo upload failed.") };
        }
      },

      // The backend has no inspector-availability endpoint; availability is
      // not persisted server-side yet.
      saveInspectorAvailability: async (_patch) => {
        return {
          ok: false,
          error:
            "Saving inspector availability is not supported by the backend yet.",
        };
      },
      setInspectorAvailabilityStatus: async (_status) => {
        return {
          ok: false,
          error:
            "Changing inspector availability status is not supported by the backend yet.",
        };
      },
      submitSupportTicket: async (input) => {
        const user = get().currentUser();
        if (!user) return { ok: false, error: "Not signed in." };
        if (!input.subject.trim() || !input.description.trim()) {
          return { ok: false, error: "Subject and description are required." };
        }
        try {
          const dto = await svcSupport.createTicket({
            category: input.category,
            subject: input.subject.trim(),
            description: input.description.trim(),
            ...(input.relatedRef?.trim() ? { related_ref: input.relatedRef.trim() } : {}),
          });
          const row = svcSupport.toSupportTicket(dto);
          set((st) => ({ supportTickets: mergeServerRows(st.supportTickets, [row]) }));
          return { ok: true, id: row.id };
        } catch (err) {
          return { ok: false, error: apiErrorText(err, "Could not submit the ticket.") };
        }
      },
      // The backend has no payout-account endpoint; payout accounts are not
      // persisted server-side yet.
      savePayoutAccount: async (_input) => {
        return {
          ok: false,
          error:
            "Saving payout details is not supported by the backend yet.",
        };
      },
      dismissOnboardingGuide: () => {
        const id = get().sessionUserId;
        if (!id) return;
        set((st) => ({
          users: st.users.map((u) =>
            u.id === id
              ? { ...u, onboardingGuideDismissed: true, onboardingCardDismissed: true }
              : u,
          ),
        }));
      },

      createInspectionQuote: async (input) => {
        const user = get().currentUser();
        if (!user || user.role !== "inspector") return { ok: false, error: "Inspectors only." };
        const ins = get().inspections.find((i) => i.id === input.inspectionId);
        if (!ins || ins.inspectorId !== user.id) return { ok: false, error: "Inspection not found." };
        const createGuard = canCreateQuote(ins);
        if (!createGuard.ok) return { ok: false, error: createGuard.reason };

        // Validate fees — reject, do not clamp
        const inspectionFee = Number(input.inspectionFee);
        if (!Number.isFinite(inspectionFee) || !Number.isInteger(inspectionFee) || inspectionFee < MIN_INSPECTION_FEE) {
          return {
            ok: false,
            error: `Inspection fee must be a whole number of at least ₦${MIN_INSPECTION_FEE.toLocaleString("en-NG")}.`,
          };
        }
        if (inspectionFee > MAX_LINE_ITEM) {
          return { ok: false, error: "Inspection fee exceeds the allowed maximum." };
        }
        const transportFee = Number(input.transportFee ?? 0);
        if (!Number.isFinite(transportFee) || !Number.isInteger(transportFee) || transportFee < 0) {
          return { ok: false, error: "Transport fee must be a whole number of ₦0 or more." };
        }
        if (transportFee > MAX_LINE_ITEM) {
          return { ok: false, error: "Transport fee exceeds the allowed maximum." };
        }
        const otherFee = Number(input.otherFee ?? 0);
        if (!Number.isFinite(otherFee) || !Number.isInteger(otherFee) || otherFee < 0) {
          return { ok: false, error: "Other charge must be a whole number of ₦0 or more." };
        }
        if (otherFee > MAX_LINE_ITEM) {
          return { ok: false, error: "Other charge exceeds the allowed maximum." };
        }
        if (otherFee > 0) {
          const label = (input.otherLabel ?? "").trim();
          if (label.length < 2 || label.length > 40) {
            return { ok: false, error: "Other charge needs a label between 2 and 40 characters." };
          }
        }
        if (input.note && input.note.length > 200) {
          return { ok: false, error: "Note must be 200 characters or fewer." };
        }
        if (!input.scheduledAt) {
          return { ok: false, error: "Appointment date/time is required." };
        }
        const when = new Date(input.scheduledAt);
        if (Number.isNaN(when.getTime())) {
          return { ok: false, error: "Appointment date/time is invalid." };
        }
        const leadMs = MIN_LEAD_HOURS * 60 * 60 * 1000;
        if (when.getTime() < Date.now() + leadMs) {
          return {
            ok: false,
            error: `Appointment must be at least ${MIN_LEAD_HOURS} hours from now.`,
          };
        }

        // Overlap check against this inspector's active jobs (availability calendar is UI-only for now)
        const overlapMs = SLOT_OVERLAP_HOURS * 60 * 60 * 1000;
        const conflict = get().inspections.find((i) => {
          if (i.inspectorId !== user.id || i.id === ins.id) return false;
          if (!(ACTIVE_SLOT_STATUSES as readonly string[]).includes(i.status)) return false;
          if (!i.scheduledAt) return false;
          const other = new Date(i.scheduledAt).getTime();
          return Math.abs(other - when.getTime()) < overlapMs;
        });
        if (conflict) {
          return { ok: false, error: "That time isn't available. Pick another slot." };
        }

        const fees = computeInspectionFees({
          inspectionFee,
          transportFee,
          otherFee,
          otherLabel: input.otherLabel,
        });
        const convId =
          input.conversationId ??
          get().conversations.find((cv) => cv.inspectionId === ins.id)?.id;

        try {
          const dto = await svcInspections.createQuote({
            inspection_id: input.inspectionId,
            scheduled_at: input.scheduledAt,
            inspection_fee: fees.inspectionFee,
            transport_fee: fees.transportFee || undefined,
            other_fee: fees.otherFee || undefined,
            other_label: fees.otherLabel,
            note: input.note,
          });
          const quote = svcInspections.toQuote(dto);
          // The quote payload carries no property/inspector/seeker ids; fill
          // them from the inspection we already hold (never invented).
          const enriched: InspectionQuote = {
            ...quote,
            propertyId: ins.propertyId,
            inspectorId: ins.inspectorId,
            studentId: ins.seekerId,
            conversationId: convId,
          };
          set((st) => ({
            inspectionQuotes: mergeServerRows(st.inspectionQuotes, [enriched]),
          }));
          set((st) => ({
            inspectionQuotes: st.inspectionQuotes.map((q) =>
              q.id !== enriched.id &&
              q.inspectionId === enriched.inspectionId &&
              ["awaiting_student", "accepted", "payment_pending"].includes(q.status)
                ? { ...q, status: "superseded" as const, supersededBy: enriched.id }
                : q,
            ),
          }));
          // Refresh the inspection — the backend updates its status/fee.
          try {
            const fresh = await svcInspections.getInspection(input.inspectionId);
            const row = svcInspections.toInspection(fresh);
            set((st) => ({ inspections: mergeServerRows(st.inspections, [row]) }));
          } catch {
            /* non-fatal: the quote itself landed */
          }
          return { ok: true, id: enriched.id };
        } catch (err) {
          return { ok: false, error: apiErrorText(err, "Could not send the payment request.") };
        }
      },
      respondInspectionQuote: async (quoteId, action) => {
        const user = get().currentUser();
        if (!user) return { ok: false, error: "Not signed in." };
        const q = get().inspectionQuotes.find((x) => x.id === quoteId);
        if (!q) return { ok: false, error: "Quote not found." };
        if (q.status === "superseded") {
          return { ok: false, error: "This request was replaced. Open the latest one." };
        }
        if (q.status !== "awaiting_student") return { ok: false, error: "Quote not available." };
        if (q.studentId !== user.id) return { ok: false, error: "Not your quote." };
        if (q.expiresAt && new Date(q.expiresAt).getTime() < Date.now()) {
          return { ok: false, error: "This quote has expired. Ask the inspector for a new one." };
        }
        const ins = get().inspections.find((i) => i.id === q.inspectionId);
        if (!ins) return { ok: false, error: "Inspection not found." };
        // Liveness: cancelled/terminal can't accept/decline meaningfully for payment
        if (["cancelled", "access_declined", "declined", "completed", "report_ready", "settled"].includes(ins.status)) {
          return { ok: false, error: "This inspection is no longer open." };
        }

        try {
          const dto = await svcInspections.respondQuote(quoteId, action);
          const fresh = svcInspections.toQuote(dto);
          set((st) => ({
            inspectionQuotes: st.inspectionQuotes.map((x) =>
              x.id === quoteId
                ? { ...x, ...fresh, propertyId: q.propertyId, inspectorId: q.inspectorId, studentId: q.studentId, conversationId: q.conversationId }
                : x,
            ),
          }));
          // The backend moves the inspection (payment_pending / declined).
          try {
            const insDto = await svcInspections.getInspection(q.inspectionId);
            const row = svcInspections.toInspection(insDto);
            set((st) => ({ inspections: mergeServerRows(st.inspections, [row]) }));
          } catch {
            /* non-fatal */
          }
          return { ok: true };
        } catch (err) {
          return { ok: false, error: apiErrorText(err, "Could not respond to the request.") };
        }
      },
      withdrawQuote: (_quoteId) => {
        // Contract `inspections.quote.withdraw` is NOT IMPLEMENTED server-side.
        // A local status flip would claim a withdrawal the backend never saw.
        return {
          ok: false,
          error:
            "Withdrawing a payment request is not supported by the backend yet. Ask the student to decline it instead.",
        };
      },

      /** Mock checkout for an accepted inspection quote. Payment success → awaiting property access. */

      // UNREACHABLE FROM THE UI: every payment control is disabled until the
      // payment contract is agreed and implemented (docs/api-contracts/payments.md).
      // The local capture below is demo-era logic that must be replaced by a real
      // backend call — never re-enable this path with a simulated success.
      payInspectionQuote: async (quoteId) => {
        const user = get().currentUser();
        if (!user) return { ok: false, error: "Not signed in." };
        const q = get().inspectionQuotes.find((x) => x.id === quoteId);
        if (!q) return { ok: false, error: "Quote not found." };
        if (q.studentId !== user.id) return { ok: false, error: "Not your quote." };
        const insPay = get().inspections.find((i) => i.id === q.inspectionId);
        if (!insPay) return { ok: false, error: "Inspection not found." };
        const latestAccepted = get()
          .inspectionQuotes.filter((x) => x.inspectionId === q.inspectionId && x.status === "accepted")
          .sort((a, b) => (b.version ?? 1) - (a.version ?? 1))[0];
        const existingPay = get().payments.find(
          (p) =>
            p.kind === "inspection" &&
            (p as { inspectionId?: string }).inspectionId === q.inspectionId &&
            (p.status === "captured" || p.status === "settled"),
        );
        const payGuard = canPayQuote(q, insPay, latestAccepted, Boolean(existingPay));
        if (!payGuard.ok) return { ok: false, error: payGuard.reason };

        try {
          // Server-side capture: the backend verifies with the configured
          // provider and reports the truth in `note` (a mock capture when
          // PAYMENT_PROVIDER is unset). Nothing is asserted as "paid" here
          // beyond what the server returned.
          const res = await svcInspections.payQuote(quoteId);
          const dto = await svcInspections.getInspection(q.inspectionId);
          const row = svcInspections.toInspection(dto);
          set((st) => ({
            inspections: mergeServerRows(st.inspections, [row]),
            inspectionQuotes: st.inspectionQuotes.map((x) =>
              x.id === quoteId ? { ...x, status: "paid" as const, paymentId: res.payment_id } : x,
            ),
          }));
          // Pull the fresh payment row (and conversations the server created).
          void get()
            .loadPayments({ force: true })
            .then(() => get().loadConversations({ force: true }))
            .then(() => get().loadInspections({ force: true }));
          const mock = Boolean(res.note && res.note.toLowerCase().includes("mock"));
          return {
            ok: true,
            paymentId: res.payment_id,
            note: res.note,
            mock,
          };
        } catch (err) {
          return { ok: false, error: apiErrorText(err, "Payment could not be completed.") };
        }
      },

      // The backend has no inspection-cancel endpoint. Cancellations are not
      // supported server-side; a local cancel would claim a state change the
      // server never recorded.
      cancelInspection: async (_inspectionId, _reason, _trigger) => {
        return {
          ok: false,
          error:
            "Cancelling an inspection is not supported by the backend yet. Contact support if you need to stop a booked inspection.",
        };
      },

      // No backend endpoint advances refunds — they are created automatically
      // on access decline and processed by the payment provider.
      advanceRefund: async (_refundId, _to) => {
        return {
          ok: false,
          error:
            "Advancing a refund is not supported. Refunds are processed automatically after access is declined.",
        };
      },
      // No backend endpoint marks an inspection as a missed appointment / no-show.
      markInspectionNotCompleted: async (_inspectionId) => {
        return {
          ok: false,
          error:
            "Marking an inspection as not completed is not supported by the backend yet.",
        };
      },

      toggleSave: async (propertyId) => {
        const s = get();
        const wasSaved = s.savedIds.includes(propertyId);
        // Optimistic flip; reverted below if the server rejects it.
        set((st) => ({
          savedIds: wasSaved
            ? st.savedIds.filter((id) => id !== propertyId)
            : [...st.savedIds, propertyId],
        }));
        try {
          const res = wasSaved
            ? await svcProperties.unsaveProperty(propertyId)
            : await svcProperties.saveProperty(propertyId);
          // Trust the server's answer over the optimistic flip.
          set((st) => ({
            savedIds: res.saved
              ? st.savedIds.includes(propertyId)
                ? st.savedIds
                : [...st.savedIds, propertyId]
              : st.savedIds.filter((id) => id !== propertyId),
          }));
          return { ok: true };
        } catch (err) {
          // Roll back the optimistic flip so the UI never claims a save that
          // the server refused.
          set((st) => ({
            savedIds: wasSaved
              ? st.savedIds.includes(propertyId)
                ? [...st.savedIds, propertyId]
                : st.savedIds
              : st.savedIds.filter((id) => id !== propertyId),
          }));
          return { ok: false, error: apiErrorText(err) };
        }
      },
      sendMessage: async (conversationId, body, extras) => {
        const s = get();
        const user = s.currentUser();
        if (!user) return { blocked: true };
        const conv = s.conversations.find((c) => c.id === conversationId);
        if (!conv) return { blocked: true };
        if (conv.restricted) return { blocked: true };

        if (conv.context === "roommate" && conv.roommateListingId) {
          const connection = s.roommateConnections.find(
            (c) =>
              c.listingId === conv.roommateListingId &&
              c.paid &&
              ((c.seekerId === user.id && c.creatorId === conv.participantIds.find((id) => id !== user.id)) ||
                (c.creatorId === user.id && c.seekerId === conv.participantIds.find((id) => id !== user.id))),
          );
          if (!canAccessRoommateChat(connection)) {
            return { blocked: true };
          }
        }

        const hasContent = Boolean(body.trim()) || Boolean(extras?.attachments?.length) || Boolean(extras?.voiceUrl);
        if (!hasContent) return { blocked: true };

        // Client-side circumvention warning still applies (local rule); the
        // message itself is sent to the server, which is authoritative for
        // delivery. Binary content is uploaded privately before creating the message.
        let warned: string | undefined;
        let circumventionWarnings = conv.circumventionWarnings;
        let restricted: boolean = conv.restricted;
        if (conv.context === "rental" && body.trim()) {
          const hit = detectCircumvention(body);
          if (hit) {
            warned = hit;
            circumventionWarnings += 1;
            if (circumventionWarnings >= 3) restricted = true;
          }
        }

        try {
          const attachments: svcMessaging.MessageAttachmentInput[] = [];
          for (const item of extras?.attachments ?? []) {
            if (!item.file) throw new Error("Please select the file again.");
            const upload = await svcUploads.uploadFile(item.file, "chat_attachment");
            attachments.push({ object_key: upload.object_key, name: item.name, duration: item.duration });
          }
          if (extras?.voiceUrl) {
            const blob = await (await fetch(extras.voiceUrl)).blob();
            const ext = blob.type.includes("mp4") ? "m4a" : blob.type.includes("ogg") ? "ogg" : "weba";
            const file = new File([blob], `Voice note.${ext}`, { type: blob.type });
            const upload = await svcUploads.uploadFile(file, "chat_attachment");
            attachments.push({ object_key: upload.object_key, name: file.name, duration: extras.voiceDurationSec });
          }
          const dto = await svcMessaging.sendMessage(conversationId, body.trim(), attachments, extras?.replyToId);
          const msg = svcMessaging.toMessage(dto);
          set((st) => ({
            messages: mergeServerRows(st.messages, [msg]),
            conversations: st.conversations.map((c) =>
              c.id === conversationId
                ? { ...c, circumventionWarnings, restricted, updatedAt: msg.createdAt }
                : c,
            ),
          }));
          return { warned, blocked: false };
        } catch (err) {
          // The server refused (gate, restriction, missing conversation):
          // surface it as a block so the UI never claims delivery.
          return { blocked: true, warned: apiErrorText(err, "Message could not be sent.") };
        }
      },
      markConversationRead: (conversationId) => {
        const s = get();
        const user = s.currentUser();
        if (!user) return;
        const stamped = now();
        set({
          conversations: s.conversations.map((c) =>
            c.id === conversationId ? { ...c, lastReadAt: stamped, unreadCount: 0 } : c,
          ),
        });
        // Optimistic. A failed stamp must not undo the local clear or toast.
        void svcMessaging.markConversationRead(conversationId).catch(() => undefined);
      },
      unreadConversationCount: () => {
        const s = get();
        const user = s.currentUser();
        if (!user) return 0;
        return s.conversations.filter(
          (c) => c.participantIds.includes(user.id) && isConversationUnread(c, user.id, s.messages),
        ).length;
      },
      startRentalConversation: async (propertyId) => {
        const user = get().currentUser();
        if (!user) return { ok: false, error: "Sign in to message the landlord." };
        try {
          // Inspection is optional. POST { property_id } opens the rental chat
          // (or returns the one that already exists for this viewer).
          const dto = await svcMessaging.createConversation({ property_id: propertyId });
          const row = svcMessaging.toConversation(dto);
          set((st) => ({ conversations: mergeServerRows(st.conversations, [row]) }));
          void get().loadMessages(row.id, { force: true });
          return { ok: true, conversationId: row.id };
        } catch (err) {
          return { ok: false, error: apiErrorText(err, "Could not open a conversation.") };
        }
      },
      startInspectionInquiry: async (propertyId, inspectorId) => {
        const s = get();
        const user = s.currentUser();
        const inspector = s.users.find((u) => u.id === inspectorId);
        if (!user || (user.role !== "student" && user.role !== "seeker"))
          return { ok: false, error: "Students and apartment seekers only." };
        if (!inspector || inspector.role !== "inspector")
          return { ok: false, error: "Inspector not found." };
        // Reuse open inspection for same property + inspector if still unpaid
        const existing = s.inspections.find(
          (ins) =>
            ins.propertyId === propertyId &&
            ins.seekerId === user.id &&
            ins.inspectorId === inspectorId &&
            !["cancelled", "completed", "report_ready", "settled", "declined", "access_declined"].includes(ins.status),
        );
        if (existing) {
          return { ok: true, inspectionId: existing.id };
        }
        try {
          const dto = await svcInspections.requestInspection({ property_id: propertyId, inspector_id: inspectorId });
          const inspection = svcInspections.toInspection(dto);
          set((st) => ({ inspections: mergeServerRows(st.inspections, [inspection]) }));
          return { ok: true, inspectionId: inspection.id };
        } catch (err) {
          return { ok: false, error: apiErrorText(err, "Could not request an inspection.") };
        }
      },
      bookAndPayInspection: (_propertyId, _inspectorId) => {
        console.warn(
          "[Fanecto] bookAndPayInspection is deprecated; use startInspectionInquiry + quote flow.",
        );
        return "";
      },
      acceptInspection: async (inspectionId) => {
        // No backend endpoint accepts an inspection directly. The real flow is:
        // inspector sends a quote → student accepts & pays → access request →
        // landlord/agent approves. Legacy "accept" has no server action.
        void inspectionId;
        return {
          ok: false,
          error:
            "Accepting an inspection directly is not supported. Send a quote instead — the student accepts and pays, then property access is requested.",
        };
      },
      declineInspection: async (inspectionId) => {
        // No backend endpoint declines an inspection directly. The real flow is
        // declining the quote (respond_inspection_quote).
        void inspectionId;
        return {
          ok: false,
          error:
            "Declining an inspection directly is not supported. Decline the pending quote instead.",
        };
      },
      // The backend auto-creates a refund only when property access is declined
      // (decide_access). There is no manual refund-start endpoint.
      startRefund: async (_inspectionId, _trigger) => {
        return {
          ok: false,
          error:
            "Manual refunds are not supported. A refund is created automatically when property access is declined.",
        };
      },
      approvePropertyAccess: async (inspectionId) => {
        const user = get().currentUser();
        if (!user) return { ok: false, error: "Not signed in." };
        const ins = get().inspections.find((i) => i.id === inspectionId);
        if (!ins) return { ok: false, error: "Inspection not found." };
        const prop = get().properties.find((p) => p.id === ins.propertyId);
        const hasPay = get().payments.some(
          (p) =>
            p.kind === "inspection" &&
            (p as { inspectionId?: string }).inspectionId === inspectionId &&
            (p.status === "captured" || p.status === "settled"),
        );
        const guard = canDecideAccess(ins, user, prop, hasPay);
        if (!guard.ok) return { ok: false, error: guard.reason };
        try {
          const dto = await svcInspections.decideAccess(inspectionId, { decision: "approve" });
          const row = svcInspections.toInspection(dto);
          set((st) => ({ inspections: mergeServerRows(st.inspections, [row]) }));
          return { ok: true };
        } catch (err) {
          return { ok: false, error: apiErrorText(err, "Could not approve access.") };
        }
      },
      declinePropertyAccess: async (inspectionId) => {
        const user = get().currentUser();
        if (!user) return { ok: false, error: "Not signed in." };
        const ins = get().inspections.find((i) => i.id === inspectionId);
        if (!ins) return { ok: false, error: "Inspection not found." };
        const prop = get().properties.find((p) => p.id === ins.propertyId);
        const hasPay = get().payments.some(
          (p) =>
            p.kind === "inspection" &&
            (p as { inspectionId?: string }).inspectionId === inspectionId &&
            (p.status === "captured" || p.status === "settled"),
        );
        const guard = canDecideAccess(ins, user, prop, hasPay);
        if (!guard.ok) return { ok: false, error: guard.reason };
        try {
          const dto = await svcInspections.decideAccess(inspectionId, { decision: "decline" });
          const row = svcInspections.toInspection(dto);
          set((st) => ({ inspections: mergeServerRows(st.inspections, [row]) }));
          // The backend auto-creates the refund row on access decline; refresh
          // so the UI shows the server's refund state, never a local guess.
          void get().loadPayments({ force: true });
          void get().loadInspections({ force: true });
          return { ok: true };
        } catch (err) {
          return { ok: false, error: apiErrorText(err, "Could not decline access.") };
        }
      },
      suggestInspectionTime: async (inspectionId, iso) => {
        const user = get().currentUser();
        if (!user) return { ok: false, error: "Not signed in." };
        const ins = get().inspections.find((i) => i.id === inspectionId);
        if (!ins) return { ok: false, error: "Inspection not found." };
        const prop = get().properties.find((p) => p.id === ins.propertyId);
        const hasPay = get().payments.some(
          (p) =>
            p.kind === "inspection" &&
            (p as { inspectionId?: string }).inspectionId === inspectionId &&
            (p.status === "captured" || p.status === "settled"),
        );
        const guard = canDecideAccess(ins, user, prop, hasPay);
        if (!guard.ok) return { ok: false, error: guard.reason };
        try {
          const dto = await svcInspections.decideAccess(inspectionId, {
            decision: "suggest_time",
            suggested_scheduled_at: iso,
          });
          const row = svcInspections.toInspection(dto);
          set((st) => ({ inspections: mergeServerRows(st.inspections, [row]) }));
          return { ok: true };
        } catch (err) {
          return { ok: false, error: apiErrorText(err, "Could not suggest a time.") };
        }
      },
      // No backend endpoint starts an inspection (no "in_progress" transition).
      startInspection: async (_inspectionId) => {
        return {
          ok: false,
          error:
            "Starting an inspection is not supported by the backend yet. Use the quote and report flow.",
        };
      },

      saveInspectionReportDraft: (inspectionId, report) => {
        const user = get().currentUser();
        if (!user) return { ok: false, error: "Not signed in." };
        const ins = get().inspections.find((i) => i.id === inspectionId);
        if (!ins) return { ok: false, error: "Not found." };
        const guard = canSubmitReport(ins, user.id);
        // Drafts allowed a bit earlier if assigned inspector and not cancelled
        if (ins.inspectorId !== user.id) return { ok: false, error: "Only the assigned inspector can edit this report." };
        if (ins.reportStatus === "ready") return { ok: false, error: "Report already submitted." };
        if (["cancelled", "access_declined", "declined", "no_show"].includes(ins.status)) {
          return { ok: false, error: "Can't edit a report for a closed inspection." };
        }
        set((st) => ({
          inspections: st.inspections.map((i) =>
            i.id === inspectionId
              ? { ...i, report, reportStatus: "draft" as const }
              : i,
          ),
        }));
        return { ok: true };
      },
      completeInspection: async (inspectionId, report) => {
        const user = get().currentUser();
        if (!user) return { ok: false, error: "Not signed in." };
        const ins = get().inspections.find((i) => i.id === inspectionId);
        if (!ins) return { ok: false, error: "Not found." };
        const guard = canSubmitReport(ins, user.id);
        if (!guard.ok) return { ok: false, error: guard.reason };
        // One report only
        if (ins.reportStatus === "ready") return { ok: false, error: "Report already submitted." };
        const hasPay = get().payments.some(
          (p) =>
            p.kind === "inspection" &&
            (p as { inspectionId?: string }).inspectionId === inspectionId &&
            (p.status === "captured" || p.status === "settled" || p.status === "settlement_pending"),
        );
        if (!hasPay) return { ok: false, error: "Payment must be captured before submitting a report." };

        try {
          // Server submission: sets report_status=ready + completed_at and
          // makes the payout eligible — all state below comes back from it.
          await svcInspections.submitReport(inspectionId, report);
          try {
            const dto = await svcInspections.getInspection(inspectionId);
            const row = svcInspections.toInspection(dto);
            set((st) => ({ inspections: mergeServerRows(st.inspections, [row]) }));
          } catch {
            /* fall through to the local projection below */
          }
          // Review prompt is a client-only concept (no backend endpoint);
          // it is created locally so the seeker is asked after a real submit.
          const existingPrompt = get().reviewPrompts?.find?.(
            (rp: { interactionId?: string }) => rp.interactionId === inspectionId,
          );
          set((st) => {
            const prompts = Array.isArray(st.reviewPrompts) ? st.reviewPrompts : [];
            const nextPrompts =
              existingPrompt || prompts.some((p) => p.interactionId === inspectionId)
                ? prompts
                : [
                    {
                      id: nid("rp"),
                      interactionId: inspectionId,
                      targetUserId: ins.inspectorId,
                      seekerId: ins.seekerId,
                      createdAt: now(),
                    },
                    ...prompts,
                  ];
            return {
              inspections: st.inspections.map((i) =>
                i.id === inspectionId
                  ? {
                      ...i,
                      report,
                      reportStatus: "ready" as const,
                      submittedAt: now(),
                      completedAt: now(),
                      status: "report_ready" as const,
                      payoutStatus: "eligible" as const,
                    }
                  : i,
              ),
              payments: st.payments.map((p) =>
                p.kind === "inspection" &&
                (p as { inspectionId?: string }).inspectionId === inspectionId &&
                p.status === "captured"
                  ? { ...p, status: "settlement_pending" as const }
                  : p,
              ),
              ...(prompts !== nextPrompts ? { reviewPrompts: nextPrompts } : {}),
            } as Partial<typeof st>;
          });
          void get().loadPayments({ force: true });
          return { ok: true };
        } catch (err) {
          return { ok: false, error: apiErrorText(err, "Could not submit the report.") };
        }
      },
      // The backend has no payout-request endpoint; payouts are not yet
      // supported server-side. A local request would claim a payout the
      // server never recorded.
      requestPayout: async (_inspectionId) => {
        return {
          ok: false,
          error:
            "Requesting a payout is not supported by the backend yet. Earnings become available once payouts are implemented.",
        };
      },
      // No backend endpoint advances payouts — they are not yet implemented.
      advancePayout: async (_payoutId, _to) => {
        return {
          ok: false,
          error: "Advancing a payout is not supported by the backend yet.",
        };
      },
      // No backend endpoint records an inspection rating yet.
      rateInspection: async (_inspectionId, _rating, _comment) => {
        return {
          ok: false,
          error: "Rating an inspection is not supported by the backend yet.",
        };
      },
      submitReview: async (_promptId, _rating, _text) => {
        return {
          ok: false,
          error: "Submitting a review is not supported by the backend yet.",
        };
      },
      dismissPrompt: (promptId) =>
        set((s) => ({ dismissedPrompts: [...s.dismissedPrompts, promptId] })),
      submitVerification: async (userId) => {
        const user = get().currentUser();
        if (!user) return { ok: false, error: "Not signed in." };
        if (user.id !== userId) return { ok: false, error: "Not allowed." };
        try {
          // Real backend endpoint: POST /auth/me/identity-verification.
          const serverUser = await svcAuth.submitIdentityVerification();
          set((s) => ({
            users: s.users.map((u) =>
              u.id === userId ? { ...serverUser, ...pickLocalFlags(u) } : u,
            ),
          }));
          return { ok: true };
        } catch (err) {
          return { ok: false, error: apiErrorText(err, "Could not submit verification.") };
        }
      },
      saveListingDraft: (draft) => set({ listingDraft: draft }),
      publishListing: async (input) => {
        const s = get();
        const user = s.currentUser();
        if (!user) return { ok: false, error: "Sign in first." };
        if (user.role === "student" || user.role === "seeker" || user.role === "inspector") {
          return { ok: false, error: "Only landlords and verified agents can publish listings." };
        }
        if (user.role === "agent" && user.verificationStatus !== "verified") {
          return { ok: false, error: "Only verified agents can publish eligible listings." };
        }
        if (user.accountStatus !== "active") {
          return { ok: false, error: "Your account cannot publish listings right now." };
        }

        try {
          // Backend flow: POST creates a draft row, POST /publish flips it to
          // published, then each presigned photo is linked by object_key
          // (the backend rejects external URLs — attach only accepts
          // caller-owned property_image keys).
          const created = await svcProperties.createProperty(svcProperties.toCreateInput(input));
          const published = await svcProperties.publishProperty(created.id);

          const keys = input.imageKeys ?? [];
          const imageErrors: string[] = [];
          let attached = 0;
          for (let i = 0; i < keys.length; i++) {
            try {
              await svcProperties.attachPropertyImage(published.id, {
                object_key: keys[i],
                is_cover: i === 0,
                sort_order: i,
              });
              attached += 1;
            } catch (err) {
              imageErrors.push(apiErrorText(err, "A photo could not be attached."));
            }
          }

          // Re-read the listing so the store carries the server's image URLs.
          let row = svcProperties.toProperty(published);
          if (attached > 0) {
            try {
              row = svcProperties.toProperty(await svcProperties.getProperty(published.id));
            } catch {
              // Keep the pre-attach row; the next list load refreshes images.
            }
          }

          set((st) => ({
            properties: mergeServerRows(st.properties, [row]),
            listingDraft: null,
          }));
          return { ok: true, id: row.id, attachedImages: attached, imageErrors };
        } catch (err) {
          return { ok: false, error: apiErrorText(err, "Publishing failed.") };
        }
      },
      updatePropertyStatus: async (id, status) => {
        const s = get();
        const prop = s.properties.find((p) => p.id === id);
        if (!prop) return { ok: false, error: "Listing not found." };
        if (prop.status === status) return { ok: true };
        try {
          const dto =
            status === "published"
              ? await svcProperties.publishProperty(id)
              : status === "unpublished"
                ? await svcProperties.unpublishProperty(id)
                : null;
          if (!dto) {
            return {
              ok: false,
              error: "That status change isn’t available. Publish, unpublish, or relist from your listings.",
            };
          }
          const row = svcProperties.toProperty(dto);
          set((st) => ({ properties: [row, ...st.properties.filter((p) => p.id !== row.id)] }));
          return { ok: true };
        } catch (err) {
          return { ok: false, error: apiErrorText(err, "Updating the listing failed.") };
        }
      },
      // Availability is `available_units` on PATCH /properties/{id}. There is
      // no separate set-availability endpoint. `reason` has no backend column.
      updateAvailability: async (propertyId, availableUnits, _reason) => {
        const prop = get().properties.find((p) => p.id === propertyId);
        if (!prop) return { ok: false, error: "Listing not found." };
        const total = prop.totalUnits ?? 1;
        const next = Math.round(availableUnits);
        if (!Number.isFinite(next) || next < 0 || next > total) {
          return {
            ok: false,
            error: "Available rooms / units must be between 0 and the total.",
          };
        }
        try {
          const row = svcProperties.toProperty(
            await svcProperties.updateProperty(propertyId, { available_units: next }),
          );
          set((st) => ({ properties: mergeServerRows(st.properties, [row]) }));
          return { ok: true };
        } catch (err) {
          return { ok: false, error: apiErrorText(err, "Could not update availability.") };
        }
      },

      createPaymentRequest: async (input) => {
        const s = get();
        const user = s.currentUser();
        if (!user) return { ok: false, error: "Sign in first." };
        if (user.role !== "landlord" && user.role !== "agent") {
          return { ok: false, error: "Only landlords or agents can send rental payment requests." };
        }
        const property = s.properties.find((p) => p.id === input.propertyId);
        if (!property) return { ok: false, error: "Property not found." };
        try {
          // The backend computes fanecto_fee / total_payable from annual_rent —
          // never computed here. conversationId / agentCommission have no
          // backend column and are dropped (reported via `unsupported`).
          const dto = await svcPayments.createRentRequest({
            property_id: input.propertyId,
            to_user_id: input.toUserId,
            annual_rent: Math.max(0, Math.round(input.annualRent)),
            period_start: input.periodStart,
            period_end: input.periodEnd,
            due_date: input.dueDate,
            ...(input.notes ? { notes: input.notes } : {}),
          });
          const row = svcPayments.toPaymentRequest(dto);
          set((st) => ({ paymentRequests: mergeServerRows(st.paymentRequests, [row]) }));
          void get().loadRentRequests({ force: true });
          const unsupported: string[] = [];
          if (input.conversationId) unsupported.push("conversationId");
          if (input.agentCommission) unsupported.push("agentCommission");
          return { ok: true, id: row.id, unsupported: unsupported.length ? unsupported : undefined };
        } catch (err) {
          return { ok: false, error: apiErrorText(err, "Could not send the payment request.") };
        }
      },
      payPaymentRequest: async (id) => {
        const s = get();
        const user = s.currentUser();
        if (!user) return { ok: false, error: "Sign in first." };
        const req = s.paymentRequests.find((r) => r.id === id);
        if (!req) return { ok: false, error: "Request not found." };
        if (req.toUserId !== user.id) return { ok: false, error: "This request is not for your account." };
        if (req.status !== "awaiting_payment") return { ok: false, error: "This request is no longer open." };
        try {
          // Server-side capture: the backend verifies with the configured
          // provider and is authoritative for the result. `provider` is "mock"
          // when no real payment provider is configured.
          const res = await svcPayments.payRentRequest(id);
          // A captured rent payment takes the home off the public market.
          if (res.status === "captured" || res.status === "paid" || res.status === "successful") {
            const rentedAt = new Date().toISOString();
            set((st) => ({
              properties: st.properties.map((property) =>
                property.id === req.propertyId
                  ? {
                      ...property,
                      status: "rented",
                      rentedAt: property.rentedAt ?? rentedAt,
                      rentedByUserId: property.rentedByUserId ?? user.id,
                    }
                  : property,
              ),
            }));
            void get().loadProperties({ force: true });
          }
          void get()
            .loadRentRequests({ force: true })
            .then(() => get().loadPayments({ force: true }));
          const mock = !res.provider || res.provider === "mock";
          return {
            ok: true,
            paymentId: res.payment_id,
            mock,
            note: mock
              ? "Captured by the backend's mock payment provider — no real bank transfer occurred."
              : `Captured via ${res.provider}.`,
          };
        } catch (err) {
          return { ok: false, error: apiErrorText(err, "Payment could not be completed.") };
        }
      },

      markNotificationsRead: async (userId) => {
        const s = get();
        if (!userId) return { ok: false, error: "Not signed in." };
        try {
          // Server marks every one of the caller's notifications read; the
          // local projection is refreshed from the response.
          await svcNotifications.markAllNotificationsRead();
          set((st) => ({
            notifications: st.notifications.map((n) =>
              n.recipientId === userId ? { ...n, read: true } : n,
            ),
          }));
          return { ok: true };
        } catch (err) {
          return { ok: false, error: apiErrorText(err, "Could not mark notifications read.") };
        }
      },
      // The backend has no user-report endpoint (reports.create is not_agreed).
      fileReport: async (_report) => {
        return {
          ok: false,
          error: "Filing a report is not supported by the backend yet.",
        };
      },
      adminSetVerification: async (userId, status, reason) => {
        try {
          // Backend accepts verified | rejected | pending on this endpoint.
          // Anything else (e.g. "suspended" used by the legacy local flow) is
          // not a verification state the server models.
          if (!["verified", "rejected", "pending"].includes(status)) {
            return {
              ok: false,
              error: `The backend cannot set verification status to "${status}".`,
            };
          }
          const updated = await svcAdmin.setVerificationStatus(userId, status);
          const actor = get().sessionUserId ?? "system";
          set((s) => ({
            users: s.users.map((u) => (u.id === userId ? { ...u, ...updated, ...pickLocalFlags(u) } : u)),
            verifications: s.verifications.some((v) => v.userId === userId)
              ? s.verifications.map((v) =>
                  v.userId === userId
                    ? { ...v, status, reason, reviewedAt: now(), reviewerId: actor }
                    : v,
                )
              : [
                  {
                    id: nid("ver"),
                    userId,
                    status,
                    submittedAt: now(),
                    reviewedAt: now(),
                    reviewerId: actor,
                    reason,
                    hasIdOnFile: true,
                    phoneOnFile: true,
                  },
                  ...s.verifications,
                ],
          }));
          return { ok: true };
        } catch (err) {
          return { ok: false, error: apiErrorText(err, "Could not update verification.") };
        }
      },
      adminToggleFanectoVerified: async (_userId, _award, _reason) => {
        // No backend endpoint toggles fanecto_verified — it is set by other
        // backend flows only. A local flip would claim an admin action the
        // server never recorded.
        return {
          ok: false,
          error:
            "Awarding or revoking Fanecto Verified is not supported by the backend yet.",
        };
      },
      adminSuspend: async (userId, reason) => {
        try {
          const updated = await svcAdmin.setUserStatus(userId, "suspended", reason);
          set((s) => ({
            users: s.users.map((u) => (u.id === userId ? { ...u, ...updated, ...pickLocalFlags(u) } : u)),
            suspensions: [
              {
                id: nid("sus"),
                targetUserId: userId,
                type: "suspended" as const,
                reason,
                actorId: s.sessionUserId ?? "system",
                startAt: now(),
                status: "active" as const,
              },
              ...s.suspensions,
            ],
          }));
          return { ok: true };
        } catch (err) {
          return { ok: false, error: apiErrorText(err, "Could not suspend the account.") };
        }
      },
      adminLift: async (userId) => {
        try {
          const updated = await svcAdmin.setUserStatus(userId, "active");
          set((s) => ({
            users: s.users.map((u) => (u.id === userId ? { ...u, ...updated, ...pickLocalFlags(u) } : u)),
            suspensions: s.suspensions.map((x) =>
              x.targetUserId === userId && x.status === "active" ? { ...x, status: "lifted" as const } : x,
            ),
          }));
          return { ok: true };
        } catch (err) {
          return { ok: false, error: apiErrorText(err, "Could not lift the suspension.") };
        }
      },
      // No backend endpoint resolves user reports (admin report moderation is
      // not implemented server-side).
      adminResolveReport: async (_id, _resolution, _status) => {
        return {
          ok: false,
          error: "Resolving a report is not supported by the backend yet.",
        };
      },
      // No backend endpoint hides reviews (review moderation is not implemented
      // server-side).
      adminHideReview: async (_id) => {
        return {
          ok: false,
          error: "Hiding a review is not supported by the backend yet.",
        };
      },
      // No backend endpoint settles payments manually — settlement is handled by
      // the payment provider / backend flow.
      settlePayment: async (_id) => {
        return {
          ok: false,
          error: "Manually settling a payment is not supported by the backend yet.",
        };
      },
      // All agreement actions are not_agreed — the backend has no agreement
      // endpoints. A local change would claim a state the server never recorded.
      upsertAgreement: async (_agreement) => {
        return { ok: false, error: "Saving a commission agreement is not supported by the backend yet." };
      },
      draftAgreement: async (_input) => {
        return {
          ok: false,
          error: "Drafting a commission agreement is not supported by the backend yet.",
        };
      },
      proposeAgreementChange: async (_id, _userId, _note, _commissionValue) => {
        return { ok: false, error: "Proposing an agreement change is not supported by the backend yet." };
      },
      acceptAgreement: async (_id, _userId) => {
        return { ok: false, error: "Accepting an agreement is not supported by the backend yet." };
      },
      rejectAgreement: async (_id, _userId, _note) => {
        return { ok: false, error: "Rejecting an agreement is not supported by the backend yet." };
      },
      endAgreement: async (_id, _userId) => {
        return { ok: false, error: "Ending an agreement is not supported by the backend yet." };
      },
      revokeAuthorization: async (_id) => {
        return { ok: false, error: "Revoking an authorisation is not supported by the backend yet." };
      },
      addNotification: (n) =>
        set((s) => ({
          notifications: [{ ...n, id: nid("n"), createdAt: now(), read: false }, ...s.notifications],
        })),
      audit: (action, target, reason) =>
        set((s) => ({
          auditLogs: [
            {
              id: nid("au"),
              actorId: s.sessionUserId ?? "system",
              action,
              target,
              reason,
              createdAt: now(),
            },
            ...s.auditLogs,
          ],
        })),

      // No backend endpoint schedules an inspection directly — scheduling comes
      // from the quote flow (scheduled_at on the quote).
      scheduleInspection: async (_inspectionId, _iso) => {
        return { ok: false, error: "Scheduling an inspection directly is not supported by the backend yet." };
      },
      // No backend endpoint sets an arbitrary inspection status — statuses move
      // through the quote/access/report state machine only.
      setInspectionStatus: async (_inspectionId, _status) => {
        return { ok: false, error: "Setting an inspection status directly is not supported by the backend yet." };
      },
      // No backend endpoint captures rent directly — rent is paid through a
      // rent request (POST /payments/rent-requests/{id}/pay). A local capture
      // would claim a payment the server never saw.
      payRent: async (_propertyId) => {
        return {
          ok: false,
          error:
            "Rent is paid from a payment request under Payments — direct rent capture is not supported by the backend yet.",
        };
      },
      createRoommateListing: async (listing, options) => {
        const user = get().currentUser();
        if (!user) return { ok: false, error: "Not signed in." };
        if (!listing.title.trim() || !listing.location.trim()) {
          return { ok: false, error: "Title and location are required." };
        }
        if (
          listing.age != null &&
          (!Number.isInteger(listing.age) || listing.age < 16 || listing.age > 100)
        ) {
          return { ok: false, error: "Age must be a whole number from 16 to 100." };
        }
        try {
          const photos = (options?.photos ?? []).slice(0, 8);
          const uploaded: string[] = [];
          for (const file of photos) {
            if (!file.type.startsWith("image/")) {
              return { ok: false, error: "Roommate photos must be images." };
            }
            if (file.size > 8_000_000) {
              return { ok: false, error: `${file.name} is larger than 8 MB.` };
            }
            const result = await svcUploads.uploadFile(file, "roommate_photo", { maxBytes: 8_000_000 });
            if (!result.public_url) {
              return { ok: false, error: "A photo uploaded, but the server did not return a public URL." };
            }
            uploaded.push(result.public_url);
          }
          const alreadyPublic = (listing.images ?? [])
            .filter((src) => /^https?:\/\//i.test(src))
            .slice(0, 8);
          const images = (uploaded.length ? uploaded : alreadyPublic).slice(0, 8);
          const dto = await svcRoommates.createListing(
            svcRoommates.listingCreateBody({ ...listing, images }),
          );
          const row = svcRoommates.toRoommateListing(dto);
          set((st) => ({ roommateListings: mergeServerRows(st.roommateListings, [row]) }));
          void get().loadRoommates({ force: true });
          return { ok: true, id: row.id };
        } catch (err) {
          return { ok: false, error: apiErrorText(err, "Could not publish the listing.") };
        }
      },
      payRoommateConnection: async (listingId) => {
        const user = get().currentUser();
        if (!user) return { ok: false, error: "Not signed in." };
        const listing = get().roommateListings.find((l) => l.id === listingId);
        if (!listing) return { ok: false, error: "Listing not found." };
        if (listing.creatorId === user.id) return { ok: false, error: "You cannot connect to your own post." };
        if (!isRoommateListingAvailableForConnection(listing, get().roommateConnections)) {
          return { ok: false, error: "This listing is not available for a new connection." };
        }
        const existing = getActiveRoommateConnection(listingId, user.id, get().roommateConnections);
        if (existing?.paid && existing.status !== "declined") {
          return { ok: false, error: "You already have an active request for this post." };
        }
        try {
          // The ₦3,000 fee is charged server-side by the connect endpoint.
          const dto = await svcRoommates.connectToListing(listingId);
          const connection = svcRoommates.toRoommateConnection(dto);
          set((st) => ({
            roommateConnections: mergeServerRows(st.roommateConnections, [connection]),
          }));
          void get()
            .loadConnections({ force: true })
            .then(() => get().loadPayments({ force: true }))
            .then(() => get().loadConversations({ force: true }));
          return { ok: true };
        } catch (err) {
          return { ok: false, error: apiErrorText(err, "Could not connect to this listing.") };
        }
      },
      updateRoommateListing: async (id, patch) => {
        const user = get().currentUser();
        if (!user) return { ok: false, error: "Not signed in." };
        if (patch.status && patch.status !== "active" && patch.status !== "paused" && patch.status !== "closed") {
          return { ok: false, error: "That status can't be saved." };
        }
        try {
          const dto = await svcRoommates.updateListing(id, svcRoommates.toListingPatch(patch));
          const row = svcRoommates.toRoommateListing(dto);
          set((st) => ({
            roommateListings: st.roommateListings.map((listing) =>
              listing.id === id ? { ...listing, ...row } : listing,
            ),
          }));
          return { ok: true };
        } catch (err) {
          return { ok: false, error: apiErrorText(err, "Could not update the listing.") };
        }
      },
      setRoommateListingStatus: async (id, status) => {
        if (status !== "active" && status !== "paused" && status !== "closed") {
          return { ok: false, error: "That status can't be saved." };
        }
        return get().updateRoommateListing(id, { status });
      },
      acceptRoommateConnection: async (connectionId) => {
        try {
          const dto = await svcRoommates.decideConnection(connectionId, true);
          const connection = svcRoommates.toRoommateConnection(dto);
          set((st) => ({
            roommateConnections: st.roommateConnections.map((c) =>
              c.id === connectionId ? { ...c, ...connection } : c,
            ),
          }));
          void get()
            .loadConnections({ force: true })
            .then(() => get().loadConversations({ force: true }));
          return { ok: true };
        } catch (err) {
          return { ok: false, error: apiErrorText(err, "Could not accept the request.") };
        }
      },
      declineRoommateConnection: async (connectionId) => {
        try {
          const dto = await svcRoommates.decideConnection(connectionId, false);
          const connection = svcRoommates.toRoommateConnection(dto);
          set((st) => ({
            roommateConnections: st.roommateConnections.map((c) =>
              c.id === connectionId ? { ...c, ...connection } : c,
            ),
          }));
          void get().loadConnections({ force: true });
          return { ok: true };
        } catch (err) {
          return { ok: false, error: apiErrorText(err, "Could not decline the request.") };
        }
      },

      resetDemo: () => set({ ...seed(), sessionUserId: get().sessionUserId }),
    }),
    {
      name: "fanecto-demo-v3",
      skipHydration: true,
      // v2 — server-backed collections are no longer persisted. Only client-only
      // state (session, saved ids, dismissed prompts, listing draft) survives a
      // reload; everything else is refetched from the backend by the loaders.
      version: 2,
      migrate: () => ({
        sessionUserId: null,
        savedIds: [],
        dismissedPrompts: [],
        listingDraft: null,
      }),
      partialize: (s) => ({
        sessionUserId: s.sessionUserId,
        savedIds: s.savedIds,
        dismissedPrompts: s.dismissedPrompts,
        listingDraft: s.listingDraft,
      }),
    },
  ),
  shallow,
);

export function useCurrentFanectoUser() {
  return useFanecto((s) => s.users.find((u) => u.id === s.sessionUserId) ?? null);
}

/** Put one server listing into the store, replacing any row with the same id. */
export function rememberProperty(row: Property) {
  useFanecto.setState((s) => ({
    properties: [row, ...s.properties.filter((property) => property.id !== row.id)],
  }));
}

/** Drop a listing the server no longer returns (404, or a completed delete). */
export function forgetProperty(id: string) {
  useFanecto.setState((s) => ({
    properties: s.properties.filter((property) => property.id !== id),
  }));
}
