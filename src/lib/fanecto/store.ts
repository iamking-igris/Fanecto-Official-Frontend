import { createWithEqualityFn } from "zustand/traditional";
import { persist } from "zustand/middleware";
import { shallow } from "zustand/shallow";
import {
  agreements as seedAgreements,
  auditLogs as seedAudit,
  authorizations as seedAuthz,
  conversations as seedConversations,
  inspections as seedInspections,
  messages as seedMessages,
  notifications as seedNotifications,
  payments as seedPayments,
  pendingReviewPrompts as seedPrompts,
  reports as seedReports,
  reviews as seedReviews,
  roommateConnections as seedConnections,
  roommateListings as seedRoommates,
  suspensions as seedSuspensions,
} from "./data/activity";
import { properties as seedProperties } from "./data/properties";
import { users as seedUsers, verificationRecords as seedVerifications } from "./data/users";
import { detectCircumvention, inspectionSplit, rentalFee } from "./format";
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
import { demoPasswordFingerprint } from "./inspector-onboarding";
import type { Role, SupportTicket,
  AgentAgreement,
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

interface FanectoState {
  users: User[];
  properties: Property[];
  inspections: Inspection[];
  payments: Payment[];
  roommateListings: RoommateListing[];
  roommateConnections: RoommateConnection[];
  agreements: AgentAgreement[];
  authorizations: typeof seedAuthz;
  conversations: Conversation[];
  messages: ChatMessage[];
  reviews: Review[];
  reviewPrompts: ReviewPrompt[];
  notifications: AppNotification[];
  reports: UserReport[];
  suspensions: typeof seedSuspensions;
  auditLogs: AuditLog[];
  verifications: VerificationRecord[];
  sessionUserId: string | null;
  savedIds: string[];
  dismissedPrompts: string[];
  listingDraft: Partial<Property> | null;
  availabilityChanges: AvailabilityChange[];
  paymentRequests: PaymentRequest[];
  /** Demo-only email→credential map. Not production auth. */
  accountCredentials: Record<string, { userId: string; fingerprint: string }>;
  tenancies: Tenancy[];
  rentObligations: RentObligation[];
  payoutAccounts: PayoutAccount[];
  payoutConsents: PayoutConsentRecord[];
  inspectionQuotes: InspectionQuote[];
  inspectionRefunds: InspectionRefund[];
  payouts: import("./types").Payout[];
  supportTickets: SupportTicket[];
}

interface FanectoActions {
  currentUser: () => User | null;
  signIn: (userId: string) => void;
  registerAccount: (input: {
    role: Role;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    password: string;
  }) => { ok: boolean; error?: string; userId?: string };
  authenticateWithPassword: (
    email: string,
    password: string,
  ) => { ok: boolean; error?: string; userId?: string };
  submitIdentityVerification: (documentLabel: string) => { ok: boolean; error?: string };
  markWelcomeSeen: () => void;
  markTourCompleted: () => void;
  dismissOnboardingCard: () => void;
  signOut: () => void;
  updateCurrentUser: (patch: Partial<User>) => void;
  saveInspectorAvailability: (
    patch: Partial<InspectorAvailabilityConfig> & { week?: InspectorAvailabilityConfig["week"] },
  ) => { ok: boolean; error?: string };
  setInspectorAvailabilityStatus: (
    status: InspectorAvailabilityConfig["status"],
  ) => { ok: boolean; error?: string };
  submitSupportTicket: (input: {
    category: string;
    subject: string;
    description: string;
    relatedRef?: string;
  }) => { ok: boolean; id?: string; error?: string };
  toggleSave: (propertyId: string) => void;
  sendMessage: (conversationId: string, body: string, extras?: { attachments?: import("./types").ChatMessage["attachments"]; voiceUrl?: string; voiceDurationSec?: number }) => { warned?: string; blocked?: boolean };
  markConversationRead: (conversationId: string) => void;
  startRentalConversation: (propertyId: string) => string;
  bookAndPayInspection: (propertyId: string, inspectorId: string) => string;
  startInspectionInquiry: (propertyId: string, inspectorId: string) => { ok: boolean; conversationId?: string; inspectionId?: string; error?: string };
  scheduleInspection: (inspectionId: string, iso: string) => void;
  acceptInspection: (inspectionId: string) => void;
  declineInspection: (inspectionId: string) => void;
  approvePropertyAccess: (inspectionId: string) => { ok: boolean; error?: string };
  declinePropertyAccess: (inspectionId: string) => { ok: boolean; error?: string };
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
  ) => { ok: boolean; error?: string; refundId?: string };
  suggestInspectionTime: (inspectionId: string, iso: string) => void;
  startInspection: (inspectionId: string) => void;
  saveInspectionReportDraft: (
    inspectionId: string,
    report: NonNullable<Inspection["report"]>,
  ) => { ok: boolean; error?: string };
  completeInspection: (
    inspectionId: string,
    report: NonNullable<Inspection["report"]>,
  ) => { ok: boolean; error?: string };
  requestPayout: (inspectionId: string) => { ok: boolean; error?: string };
  advancePayout: (payoutId: string, to: "paid" | "failed") => { ok: boolean; error?: string };
  setInspectionStatus: (inspectionId: string, status: Inspection["status"]) => void;
  payRent: (propertyId: string) => { ok: boolean; error?: string; paymentId?: string };
  createRoommateListing: (listing: Omit<RoommateListing, "id" | "createdAt" | "status" | "creatorId">) => string;
  payRoommateConnection: (listingId: string) => { ok: boolean; error?: string };
  updateRoommateListing: (id: string, patch: Partial<RoommateListing>) => void;
  setRoommateListingStatus: (id: string, status: RoommateListing["status"]) => void;
  acceptRoommateConnection: (connectionId: string) => void;
  declineRoommateConnection: (connectionId: string) => void;
  rateInspection: (inspectionId: string, rating: number, comment?: string) => void;
  submitReview: (promptId: string, rating: number, text: string) => void;
  dismissPrompt: (promptId: string) => void;
  submitVerification: (userId: string) => void;
  saveListingDraft: (draft: Partial<Property>) => void;
  publishListing: (
    input: Omit<Property, "id" | "createdAt" | "savedCount" | "status" | "inspected"> & {
      status?: Property["status"];
    },
  ) => { ok: boolean; error?: string; id?: string };
  updatePropertyStatus: (id: string, status: Property["status"]) => void;
  updateAvailability: (propertyId: string, availableUnits: number, reason?: string) => { ok: boolean; error?: string };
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
  }) => { ok: boolean; error?: string; id?: string };
  payPaymentRequest: (id: string) => { ok: boolean; error?: string };
  markNotificationsRead: (userId: string) => void;
  fileReport: (report: Omit<UserReport, "id" | "createdAt" | "status">) => void;
  adminSetVerification: (userId: string, status: VerificationStatus, reason?: string) => void;
  adminToggleFanectoVerified: (userId: string, award: boolean, reason: string) => void;
  adminSuspend: (userId: string, reason: string) => void;
  adminLift: (userId: string) => void;
  adminResolveReport: (id: string, resolution: string, status: UserReport["status"]) => void;
  adminHideReview: (id: string) => void;
  settlePayment: (id: string) => void;
  upsertAgreement: (agreement: AgentAgreement) => void;
  draftAgreement: (
    input: Omit<
      AgentAgreement,
      "id" | "createdAt" | "history" | "version" | "landlordAccepted" | "agentAccepted" | "status"
    >,
  ) => string;
  proposeAgreementChange: (id: string, userId: string, note: string, commissionValue: number) => void;
  acceptAgreement: (id: string, userId: string) => void;
  rejectAgreement: (id: string, userId: string, note: string) => void;
  endAgreement: (id: string, userId: string) => void;
  revokeAuthorization: (id: string) => void;
  addNotification: (n: Omit<AppNotification, "id" | "createdAt" | "read">) => void;
  audit: (action: string, target: string, reason?: string) => void;
  resetDemo: () => void;
  savePayoutAccount: (input: {
    bankName: string;
    accountNumber: string;
    accountName: string;
    resolvedAccountName?: string;
    consentText: string;
  }) => { ok: boolean; error?: string; id?: string };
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
  }) => { ok: boolean; error?: string; id?: string };
  respondInspectionQuote: (
    quoteId: string,
    action: "accept" | "decline",
  ) => { ok: boolean; error?: string };
  requestQuoteChanges: (
    quoteId: string,
    note: string,
  ) => { ok: boolean; error?: string };
  withdrawQuote: (quoteId: string) => { ok: boolean; error?: string };
  payInspectionQuote: (
    quoteId: string,
    opts?: { simulateFailure?: boolean },
  ) => { ok: boolean; error?: string };
  cancelInspection: (
    inspectionId: string,
    reason?: string,
    trigger?:
      | "student_cancel"
      | "inspector_cancel"
      | "property_unavailable"
      | "missed_appointment_closed",
  ) => { ok: boolean; error?: string };
  advanceRefund: (
    refundId: string,
    to: "processing" | "refunded" | "failed",
  ) => { ok: boolean; error?: string };
  /** Admin simulation only — product window unresolved */
  markInspectionNotCompleted: (inspectionId: string) => { ok: boolean; error?: string };
}

function nid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

function now() {
  return new Date().toISOString();
}

const seed = (): FanectoState => ({
  users: seedUsers,
  properties: seedProperties,
  inspections: seedInspections,
  payments: seedPayments,
  roommateListings: seedRoommates,
  roommateConnections: seedConnections,
  agreements: seedAgreements,
  authorizations: seedAuthz,
  conversations: seedConversations,
  messages: seedMessages,
  reviews: seedReviews,
  reviewPrompts: seedPrompts,
  notifications: seedNotifications,
  reports: seedReports,
  suspensions: seedSuspensions,
  auditLogs: seedAudit,
  verifications: seedVerifications,
  sessionUserId: null,
  savedIds: ["p-akoka-self", "p-yaba-mini", "p-gbagada-shared"],
  dismissedPrompts: [],
  listingDraft: null,
  availabilityChanges: [],
  paymentRequests: [],
  accountCredentials: {},
  supportTickets: [],
  tenancies: [
    {
      id: "tn-chioma-akoka",
      propertyId: "p-akoka-self",
      tenantId: "u-chioma",
      landlordId: "u-funke",
      annualRent: 4500000,
      frequency: "annually",
      startDate: "2025-10-01",
      status: "active",
    },
  ],
  payoutAccounts: [
    {
      id: "pa-ngozi",
      userId: "u-ngozi",
      bankName: "GTBank",
      accountNumber: "0123456789",
      accountName: "Ngozi Eze",
      resolvedAccountName: "NGOZI EZE",
      status: "ready_for_review",
      consentVersion: "payout-consent-v1-provisional",
      consentAt: "2026-08-01T12:00:00.000Z",
      updatedAt: "2026-08-01T12:00:00.000Z",
    },
  ],
  payoutConsents: [],
  inspectionQuotes: [],
  inspectionRefunds: [],
  payouts: [],
  rentObligations: [
    {
      id: "ro-chioma-akoka-prev",
      tenancyId: "tn-chioma-akoka",
      propertyId: "p-akoka-self",
      tenantId: "u-chioma",
      periodLabel: "Oct 2025 – Sep 2026",
      periodStart: "2025-10-01",
      periodEnd: "2026-09-30",
      dueDate: "2025-10-01",
      amount: 4500000,
      frequency: "annually",
      status: "paid",
    },
    {
      id: "ro-chioma-akoka-next",
      tenancyId: "tn-chioma-akoka",
      propertyId: "p-akoka-self",
      tenantId: "u-chioma",
      periodLabel: "Oct 2026 – Sep 2027",
      periodStart: "2026-10-01",
      periodEnd: "2027-09-30",
      dueDate: "2026-11-01",
      amount: 4500000,
      frequency: "annually",
      status: "upcoming",
    },
  ],
});

export const useFanecto = createWithEqualityFn<FanectoState & FanectoActions>()(
  persist(
    (set, get) => ({
      ...seed(),
      currentUser: () => get().users.find((u) => u.id === get().sessionUserId) ?? null,
      signIn: (userId) => set({ sessionUserId: userId }),
      signOut: () => set({ sessionUserId: null }),
      registerAccount: (input) => {
        const email = input.email.trim().toLowerCase();
        const firstName = input.firstName.trim();
        const lastName = input.lastName.trim();
        const phone = input.phone.trim();
        const password = input.password;
        if (!firstName || !lastName) return { ok: false, error: "First and last name are required." };
        if (!email || !email.includes("@")) return { ok: false, error: "Enter a valid email." };
        if (!phone) return { ok: false, error: "Phone is required." };
        if (password.length < 6) return { ok: false, error: "Password must be at least 6 characters (demo)." };
        const exists = get().users.some((u) => u.email.toLowerCase() === email);
        if (exists || get().accountCredentials[email]) {
          return { ok: false, error: "An account with this email already exists. Sign in instead." };
        }
        const id = nid("u");
        const nowIso = now();
        const user: User = {
          id,
          role: input.role,
          firstName,
          lastName,
          displayName: `${firstName} ${lastName}`.trim(),
          email,
          phone,
          avatar: `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(id)}`,
          city: "Lagos",
          area: "",
          bio: "",
          accountStatus: "active",
          verificationStatus: "unverified",
          fanectoVerified: false,
          joinedAt: nowIso.slice(0, 10),
          welcomeSeen: false,
          tourCompleted: false,
          // Inspectors start blank — no fee, areas, or schedule
          inspectionFee: undefined,
          serviceAreas: input.role === "inspector" ? [] : undefined,
        };
        const fingerprint = demoPasswordFingerprint(password);
        set((st) => ({
          users: [user, ...st.users],
          accountCredentials: {
            ...st.accountCredentials,
            [email]: { userId: id, fingerprint },
          },
          sessionUserId: id,
        }));
        return { ok: true, userId: id };
      },
      authenticateWithPassword: (email, password) => {
        const key = email.trim().toLowerCase();
        const cred = get().accountCredentials[key];
        if (cred) {
          if (!password || cred.fingerprint !== demoPasswordFingerprint(password)) {
            return { ok: false, error: "Incorrect email or password." };
          }
          set({ sessionUserId: cred.userId });
          return { ok: true, userId: cred.userId };
        }
        // Seeded demo personas: email match; password optional for seed-only accounts
        const user = get().users.find((u) => u.email.toLowerCase() === key);
        if (user) {
          set({ sessionUserId: user.id });
          return { ok: true, userId: user.id };
        }
        return { ok: false, error: "No account found with that email." };
      },
      submitIdentityVerification: (documentLabel) => {
        const user = get().currentUser();
        if (!user) return { ok: false, error: "Not signed in." };
        const label = documentLabel.trim();
        if (!label) return { ok: false, error: "Select or name a document first." };
        set((st) => ({
          users: st.users.map((u) =>
            u.id === user.id
              ? {
                  ...u,
                  verificationStatus: "pending",
                  identitySubmittedAt: now(),
                  identityDocumentLabel: label,
                }
              : u,
          ),
          verifications: st.verifications.some((v) => v.userId === user.id)
            ? st.verifications.map((v) =>
                v.userId === user.id
                  ? {
                      ...v,
                      status: "pending" as const,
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
                  status: "pending" as const,
                  submittedAt: now(),
                  hasIdOnFile: true,
                  phoneOnFile: true,
                },
                ...st.verifications,
              ],
        }));
        return { ok: true };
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

      updateCurrentUser: (patch) => {
        const id = get().sessionUserId;
        if (!id) return;
        set((st) => ({
          users: st.users.map((u) => {
            if (u.id !== id) return u;
            const next = { ...u, ...patch };
            if (patch.firstName || patch.lastName) {
              const fn = patch.firstName ?? u.firstName;
              const ln = patch.lastName ?? u.lastName;
              next.displayName = `${fn} ${ln}`.trim();
            }
            if ("feeRangeMin" in patch && patch.feeRangeMin === undefined) {
              delete next.feeRangeMin;
            }
            if ("feeRangeMax" in patch && patch.feeRangeMax === undefined) {
              delete next.feeRangeMax;
            }
            return next;
          }),
        }));
      },

      saveInspectorAvailability: (patch) => {
        const user = get().currentUser();
        if (!user || user.role !== "inspector") return { ok: false, error: "Inspectors only." };
        const current = resolveAvailability(user);
        const next: InspectorAvailabilityConfig = {
          status: patch.status ?? current.status,
          week: patch.week ? { ...current.week, ...patch.week } : current.week,
          serviceAreas:
            patch.serviceAreas !== undefined ? [...patch.serviceAreas] : [...current.serviceAreas],
          updatedAt: new Date().toISOString(),
        };
        // Keep open only if still eligible
        if (next.status === "open") {
          const gate = canOpenAvailability(next);
          if (!gate.ok) next.status = "paused";
        }
        set((st) => ({
          users: st.users.map((u) =>
            u.id === user.id
              ? {
                  ...u,
                  availability: next,
                  serviceAreas: next.serviceAreas,
                }
              : u,
          ),
        }));
        return { ok: true };
      },
      setInspectorAvailabilityStatus: (status) => {
        const user = get().currentUser();
        if (!user || user.role !== "inspector") return { ok: false, error: "Inspectors only." };
        const current = resolveAvailability(user);
        if (status === "open") {
          const gate = canOpenAvailability(current);
          if (!gate.ok) {
            return {
              ok: false,
              error: `Finish setup first: ${gate.missing.join(" and ")}.`,
            };
          }
        }
        const next: InspectorAvailabilityConfig = {
          ...current,
          status,
          updatedAt: new Date().toISOString(),
        };
        set((st) => ({
          users: st.users.map((u) =>
            u.id === user.id
              ? {
                  ...u,
                  availability: next,
                  serviceAreas: next.serviceAreas,
                }
              : u,
          ),
        }));
        return { ok: true };
      },
      submitSupportTicket: (input) => {
        const user = get().currentUser();
        if (!user) return { ok: false, error: "Not signed in." };
        if (!input.subject.trim() || !input.description.trim()) {
          return { ok: false, error: "Subject and description are required." };
        }
        const id = `FCT-SUP-${Math.floor(10000 + Math.random() * 89999)}`;
        const row: SupportTicket = {
          id,
          userId: user.id,
          category: input.category,
          subject: input.subject.trim(),
          description: input.description.trim(),
          relatedRef: input.relatedRef?.trim() || undefined,
          status: "submitted",
          createdAt: now(),
        };
        set((st) => ({ supportTickets: [row, ...st.supportTickets] }));
        return { ok: true, id };
      },
      savePayoutAccount: (input) => {
        const user = get().currentUser();
        if (!user || user.role !== "inspector") return { ok: false, error: "Inspectors only." };
        const acct = input.accountNumber.replace(/\D/g, "");
        if (!input.bankName.trim()) return { ok: false, error: "Select a bank." };
        if (acct.length < 10) return { ok: false, error: "Enter a valid account number." };
        if (!input.accountName.trim()) return { ok: false, error: "Confirm the account name." };
        const id = nid("pa");
        const masked = acct.length > 4 ? `${"*".repeat(Math.max(0, acct.length - 4))}${acct.slice(-4)}` : "****";
        const row: PayoutAccount = {
          id,
          userId: user.id,
          bankName: input.bankName.trim(),
          accountNumber: acct,
          accountName: input.accountName.trim(),
          resolvedAccountName: input.resolvedAccountName?.trim() || input.accountName.trim(),
          status: "ready_for_review",
          consentVersion: "payout-consent-v1-provisional",
          consentAt: now(),
          updatedAt: now(),
        };
        const consent: PayoutConsentRecord = {
          id: nid("pc"),
          userId: user.id,
          payoutAccountId: id,
          consentVersion: "payout-consent-v1-provisional",
          consentText: input.consentText,
          confirmed: true,
          createdAt: now(),
          resolvedAccountName: row.resolvedAccountName,
          bankName: row.bankName,
          accountNumberMasked: masked,
        };
        set((st) => ({
          payoutAccounts: [row, ...st.payoutAccounts.filter((p) => p.userId !== user.id)],
          payoutConsents: [consent, ...st.payoutConsents],
          users: st.users.map((u) => (u.id === user.id ? { ...u, payoutAccountId: id } : u)),
        }));
        return { ok: true, id };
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

      createInspectionQuote: (input) => {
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
        const id = nid("iq");
        const convId =
          input.conversationId ??
          get().conversations.find((cv) => cv.inspectionId === ins.id)?.id;

        set((st) => {
          const prev = st.inspectionQuotes.map((q) =>
            q.inspectionId === input.inspectionId &&
            ["awaiting_student", "accepted", "changes_requested", "payment_pending"].includes(q.status)
              ? { ...q, status: "superseded" as const, supersededBy: id }
              : q,
          );
          const prevMax = st.inspectionQuotes
            .filter((q) => q.inspectionId === input.inspectionId)
            .reduce((m, q) => Math.max(m, q.version ?? 1), 0);
          const quote: InspectionQuote = {
            id,
            inspectionId: input.inspectionId,
            conversationId: convId,
            propertyId: ins.propertyId,
            inspectorId: user.id,
            studentId: ins.seekerId,
            scheduledAt: input.scheduledAt,
            inspectionFee: fees.inspectionFee,
            transportFee: fees.transportFee,
            otherFee: fees.otherFee,
            otherLabel: fees.otherLabel,
            totalPayable: fees.totalPayable,
            fanectoShare: fees.fanectoShare,
            inspectorShare: fees.inspectorShare,
            note: input.note,
            status: "awaiting_student",
            createdAt: now(),
            version: prevMax + 1,
          };
          // Do NOT mutate inspection.fee / scheduledAt / status until student accepts
          const notifs = [
            {
              id: nid("n"),
              recipientId: ins.seekerId,
              type: "inspection_quote",
              title: "New payment request",
              body: `New payment request from ${user.displayName}: ₦${fees.totalPayable.toLocaleString("en-NG")}`,
              href: convId ? `/messages?c=${convId}` : "/inspections",
              read: false,
              createdAt: now(),
            },
          ];
          return {
            inspectionQuotes: [quote, ...prev],
            messages: convId
              ? [
                  {
                    id: nid("m"),
                    conversationId: convId,
                    senderId: user.id,
                    body: "Payment request sent",
                    createdAt: now(),
                    kind: "quote" as const,
                    quoteId: id,
                  },
                  ...st.messages,
                ]
              : st.messages,
            notifications: [...notifs, ...st.notifications],
          };
        });
        return { ok: true, id };
      },
      respondInspectionQuote: (quoteId, action) => {
        const user = get().currentUser();
        if (!user) return { ok: false, error: "Not signed in." };
        const q = get().inspectionQuotes.find((x) => x.id === quoteId);
        if (!q) return { ok: false, error: "Quote not found." };
        if (q.status === "superseded") {
          return { ok: false, error: "This request was replaced. Open the latest one." };
        }
        if (q.status !== "awaiting_student") return { ok: false, error: "Quote not available." };
        if (q.studentId !== user.id) return { ok: false, error: "Not your quote." };
        const ins = get().inspections.find((i) => i.id === q.inspectionId);
        if (!ins) return { ok: false, error: "Inspection not found." };
        // Liveness: cancelled/terminal can't accept/decline meaningfully for payment
        if (["cancelled", "access_declined", "declined", "completed", "report_ready", "settled"].includes(ins.status)) {
          return { ok: false, error: "This inspection is no longer open." };
        }
        const convId =
          q.conversationId ?? get().conversations.find((cv) => cv.inspectionId === ins.id)?.id;

        set((st) => {
          const accepted = action === "accept";
          const messages = [...st.messages];
          if (convId && !accepted) {
            messages.unshift({
              id: nid("m"),
              conversationId: convId,
              senderId: user.id,
              body: "Request declined",
              createdAt: now(),
              kind: "system" as const,
            });
          }
          const notifs = [
            {
              id: nid("n"),
              recipientId: q.inspectorId,
              type: "inspection_quote",
              title: accepted ? "Request accepted" : "Request declined",
              body: accepted
                ? `${user.displayName} accepted your request. Waiting for payment.`
                : `${user.displayName} declined your payment request.`,
              href: convId ? `/inspector/messages?c=${convId}` : "/inspector/inspections",
              read: false,
              createdAt: now(),
            },
          ];
          return {
            inspectionQuotes: st.inspectionQuotes.map((x) =>
              x.id === quoteId
                ? {
                    ...x,
                    status: accepted ? ("accepted" as const) : ("declined" as const),
                    respondedAt: now(),
                    acceptedAt: accepted ? now() : x.acceptedAt,
                  }
                : x,
            ),
            inspections: st.inspections.map((i) =>
              i.id === q.inspectionId
                ? accepted
                  ? {
                      ...i,
                      status: "payment_pending" as const,
                      fee: q.totalPayable,
                      scheduledAt: q.scheduledAt,
                    }
                  : i
                : i,
            ),
            messages,
            notifications: [...notifs, ...st.notifications],
          };
        });
        return { ok: true };
      },
      requestQuoteChanges: (quoteId, note) => {
        const user = get().currentUser();
        if (!user) return { ok: false, error: "Not signed in." };
        const q = get().inspectionQuotes.find((x) => x.id === quoteId);
        if (!q || q.status !== "awaiting_student") return { ok: false, error: "Quote not available." };
        if (q.studentId !== user.id) return { ok: false, error: "Not your quote." };
        const trimmed = note.trim();
        if (trimmed.length < 10 || trimmed.length > 300) {
          return { ok: false, error: "Describe the change in 10–300 characters." };
        }
        const convId =
          q.conversationId ?? get().conversations.find((cv) => cv.inspectionId === q.inspectionId)?.id;
        set((st) => ({
          inspectionQuotes: st.inspectionQuotes.map((x) =>
            x.id === quoteId
              ? {
                  ...x,
                  status: "changes_requested" as const,
                  changeRequestNote: trimmed,
                  changeRequestedAt: now(),
                  respondedAt: now(),
                }
              : x,
          ),
          messages: convId
            ? [
                {
                  id: nid("m"),
                  conversationId: convId,
                  senderId: user.id,
                  body: trimmed,
                  createdAt: now(),
                  kind: "quote_changes" as const,
                  quoteId,
                },
                ...st.messages,
              ]
            : st.messages,
          notifications: [
            {
              id: nid("n"),
              recipientId: q.inspectorId,
              type: "inspection_quote",
              title: "Changes requested",
              body: `${user.displayName} asked for changes to your payment request.`,
              href: convId ? `/inspector/messages?c=${convId}` : "/inspector/inspections",
              read: false,
              createdAt: now(),
            },
            ...st.notifications,
          ],
        }));
        return { ok: true };
      },
      withdrawQuote: (quoteId) => {
        const user = get().currentUser();
        if (!user || user.role !== "inspector") return { ok: false, error: "Inspectors only." };
        const q = get().inspectionQuotes.find((x) => x.id === quoteId);
        if (!q) return { ok: false, error: "Quote not found." };
        if (q.inspectorId !== user.id) return { ok: false, error: "Not your quote." };
        if (q.status !== "awaiting_student" && q.status !== "accepted" && q.status !== "changes_requested") {
          return { ok: false, error: "This request can no longer be withdrawn." };
        }
        const convId =
          q.conversationId ?? get().conversations.find((cv) => cv.inspectionId === q.inspectionId)?.id;
        const wasAccepted = q.status === "accepted";
        set((st) => ({
          inspectionQuotes: st.inspectionQuotes.map((x) =>
            x.id === quoteId
              ? { ...x, status: "cancelled" as const, withdrawnAt: now(), respondedAt: now() }
              : x,
          ),
          inspections: st.inspections.map((i) =>
            i.id === q.inspectionId && wasAccepted && i.status === "payment_pending"
              ? { ...i, status: "requested" as const }
              : i,
          ),
          messages: convId
            ? [
                {
                  id: nid("m"),
                  conversationId: convId,
                  senderId: user.id,
                  body: "Request withdrawn",
                  createdAt: now(),
                  kind: "system" as const,
                },
                ...st.messages,
              ]
            : st.messages,
          notifications: [
            {
              id: nid("n"),
              recipientId: q.studentId,
              type: "inspection_quote",
              title: "Request withdrawn",
              body: `${user.displayName} withdrew the payment request.`,
              href: convId ? `/messages?c=${convId}` : "/inspections",
              read: false,
              createdAt: now(),
            },
            ...st.notifications,
          ],
        }));
        return { ok: true };
      },

      /** Mock checkout for an accepted inspection quote. Payment success → awaiting property access. */

      payInspectionQuote: (quoteId, opts) => {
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

        // Availability recheck (overlap)
        if (q.scheduledAt) {
          const when = new Date(q.scheduledAt).getTime();
          const overlapMs = SLOT_OVERLAP_HOURS * 60 * 60 * 1000;
          const conflict = get().inspections.find((i) => {
            if (i.inspectorId !== q.inspectorId || i.id === insPay.id) return false;
            if (!(ACTIVE_SLOT_STATUSES as readonly string[]).includes(i.status)) return false;
            if (!i.scheduledAt) return false;
            return Math.abs(new Date(i.scheduledAt).getTime() - when) < overlapMs;
          });
          if (conflict) {
            return {
              ok: false,
              error: "That time is no longer available. Ask the inspector for a new payment request.",
            };
          }
        }

        const payId = nid("pay");
        const reference = `FCT-INS-${Math.floor(10000 + Math.random() * 89999)}`;
        const convId =
          q.conversationId ?? get().conversations.find((cv) => cv.inspectionId === q.inspectionId)?.id;
        const prop = get().properties.find((p) => p.id === q.propertyId);

        if (opts?.simulateFailure) {
          const failedPayment: Payment = {
            id: payId,
            kind: "inspection",
            inspectionId: q.inspectionId,
            payerId: user.id,
            inspectorId: q.inspectorId,
            amount: q.totalPayable,
            fanectoShare: q.fanectoShare,
            inspectorShare: q.inspectorShare,
            status: "failed",
            createdAt: now(),
            reference,
            quoteId: q.id,
            failureReason: "Card declined (demo)",
          };
          set((st) => ({
            payments: [failedPayment, ...st.payments],
            messages: convId
              ? [
                  {
                    id: nid("m"),
                    conversationId: convId,
                    senderId: user.id,
                    body: "Payment failed (demo)",
                    createdAt: now(),
                    kind: "system" as const,
                  },
                  ...st.messages,
                ]
              : st.messages,
            notifications: [
              {
                id: nid("n"),
                recipientId: user.id,
                type: "inspection_payment",
                title: "Payment failed (demo)",
                body: "Card declined (demo). You can try again.",
                href: convId ? `/messages?c=${convId}` : "/payments",
                read: false,
                createdAt: now(),
              },
              ...st.notifications,
            ],
          }));
          return { ok: false, error: "Card declined (demo)" };
        }

        const payment: Payment = {
          id: payId,
          kind: "inspection",
          inspectionId: q.inspectionId,
          payerId: user.id,
          inspectorId: q.inspectorId,
          amount: q.totalPayable,
          fanectoShare: q.fanectoShare,
          inspectorShare: q.inspectorShare,
          status: "captured",
          createdAt: now(),
          reference,
          quoteId: q.id,
        };

        const notifs: import("./types").AppNotification[] = [
          {
            id: nid("n"),
            recipientId: user.id,
            type: "inspection_payment",
            title: "Payment received (demo)",
            body: "Payment received. Waiting for access approval.",
            href: convId ? `/messages?c=${convId}` : "/inspections",
            read: false,
            createdAt: now(),
          },
          {
            id: nid("n"),
            recipientId: q.inspectorId,
            type: "inspection_payment",
            title: "Payment received (demo)",
            body: "Payment received. Waiting for access approval. You can't visit yet.",
            href: convId ? `/inspector/messages?c=${convId}` : "/inspector/inspections",
            read: false,
            createdAt: now(),
          },
        ];
        if (prop?.landlordId) {
          notifs.push({
            id: nid("n"),
            recipientId: prop.landlordId,
            type: "inspection_update",
            title: "Access request",
            body: `An inspector is scheduled to visit ${prop.title}${q.scheduledAt ? ` on ${new Date(q.scheduledAt).toLocaleString("en-NG")}` : ""}.`,
            href: "/landlord/inspections",
            read: false,
            createdAt: now(),
          });
        }
        if (prop?.agentId && prop.agentId !== prop.landlordId) {
          notifs.push({
            id: nid("n"),
            recipientId: prop.agentId,
            type: "inspection_update",
            title: "Access request",
            body: `An inspector is scheduled to visit ${prop.title}${q.scheduledAt ? ` on ${new Date(q.scheduledAt).toLocaleString("en-NG")}` : ""}.`,
            href: "/agent/inspections",
            read: false,
            createdAt: now(),
          });
        }

        set((st) => ({
          payments: [payment, ...st.payments],
          inspectionQuotes: st.inspectionQuotes.map((x) =>
            x.id === quoteId ? { ...x, status: "paid" as const, paymentId: payId } : x,
          ),
          inspections: st.inspections.map((i) =>
            i.id === q.inspectionId
              ? {
                  ...i,
                  status: "awaiting_property_authorization" as const,
                  paidAt: now(),
                  chatUnlocked: true,
                  fee: q.totalPayable,
                  scheduledAt: q.scheduledAt,
                  propertyAuthorizationStatus: "pending" as const,
                  payoutStatus: "pending" as const,
                }
              : i,
          ),
          messages: convId
            ? [
                {
                  id: nid("m"),
                  conversationId: convId,
                  senderId: user.id,
                  body: "Payment received (demo)",
                  createdAt: now(),
                  kind: "system" as const,
                },
                ...st.messages,
              ]
            : st.messages,
          notifications: [...notifs, ...st.notifications],
        }));
        return { ok: true };
      },

      cancelInspection: (inspectionId, reason, trigger) => {
        const user = get().currentUser();
        if (!user) return { ok: false, error: "Not signed in." };
        const ins = get().inspections.find((i) => i.id === inspectionId);
        if (!ins) return { ok: false, error: "Not found." };
        if (ins.seekerId !== user.id && ins.inspectorId !== user.id) {
          return { ok: false, error: "Not allowed." };
        }
        if (ins.status === "cancelled") {
          return { ok: false, error: "Already cancelled." };
        }
        const cancelGuard = canCancelInspection(ins);
        if (!cancelGuard.ok) return { ok: false, error: cancelGuard.reason };

        const who: "student_cancel" | "inspector_cancel" | "property_unavailable" | "missed_appointment_closed" =
          trigger ??
          (user.id === ins.seekerId
            ? "student_cancel"
            : reason?.toLowerCase().includes("unavailable")
              ? "property_unavailable"
              : "inspector_cancel");

        const convId = get().conversations.find((cv) => cv.inspectionId === inspectionId)?.id;

        set((st) => ({
          inspections: st.inspections.map((i) =>
            i.id === inspectionId
              ? {
                  ...i,
                  status: "cancelled" as const,
                  cancellationReason: reason ?? who,
                  cancelledAt: now(),
                  cancelledBy: user.id,
                  propertyAuthorizationStatus:
                    i.propertyAuthorizationStatus === "pending" ||
                    i.propertyAuthorizationStatus === "reschedule_suggested"
                      ? ("not_required" as const)
                      : i.propertyAuthorizationStatus,
                  payoutStatus: "not_applicable" as const,
                }
              : i,
          ),
          inspectionQuotes: st.inspectionQuotes.map((q) =>
            q.inspectionId === inspectionId &&
            !["paid", "cancelled", "superseded", "declined"].includes(q.status)
              ? { ...q, status: "cancelled" as const, withdrawnAt: now() }
              : q,
          ),
          messages: convId
            ? [
                {
                  id: nid("m"),
                  conversationId: convId,
                  senderId: user.id,
                  body: "Inspection cancelled",
                  createdAt: now(),
                  kind: "system" as const,
                },
                ...st.messages,
              ]
            : st.messages,
          notifications: [
            {
              id: nid("n"),
              recipientId: user.id === ins.seekerId ? ins.inspectorId : ins.seekerId,
              type: "inspection_update",
              title: "Inspection cancelled",
              body: reason
                ? `Cancelled: ${reason}`
                : "This inspection was cancelled.",
              href: user.id === ins.seekerId ? "/inspector/inspections" : "/inspections",
              read: false,
              createdAt: now(),
            },
            ...st.notifications,
          ],
        }));

        // Refund if eligible (idempotent via startRefund)
        const refundResult = get().startRefund(inspectionId, who);
        if (!refundResult.ok) {
          // Unpaid cancel — ensure not_applicable
          set((st) => ({
            inspections: st.inspections.map((i) =>
              i.id === inspectionId && !i.refundStatus
                ? { ...i, refundStatus: "not_applicable" as const }
                : i,
            ),
          }));
        }
        return { ok: true };
      },

      advanceRefund: (refundId, to) => {
        const user = get().currentUser();
        if (!user || user.role !== "admin") {
          return { ok: false, error: "Admin only (demo simulation)." };
        }
        const refund = get().inspectionRefunds.find((r) => r.id === refundId);
        if (!refund) return { ok: false, error: "Refund not found." };
        const allowed: Record<string, string[]> = {
          initiated: ["processing", "failed"],
          processing: ["refunded", "failed"],
          failed: ["processing"], // retry
        };
        if (!(allowed[refund.status] ?? []).includes(to)) {
          return {
            ok: false,
            error: `Cannot move refund from ${refund.status} to ${to}.`,
          };
        }
        const paymentId = refund.paymentId;
        set((st) => {
          let payments = st.payments;
          let inspections = st.inspections;
          if (to === "refunded" && paymentId) {
            payments = st.payments.map((p) =>
              p.id === paymentId
                ? {
                    ...p,
                    status: "refunded" as const,
                    refundedAt: now(),
                  }
                : p,
            );
            inspections = st.inspections.map((i) =>
              i.id === refund.inspectionId
                ? { ...i, refundStatus: "refunded" as const }
                : i,
            );
          } else if (to === "processing") {
            inspections = st.inspections.map((i) =>
              i.id === refund.inspectionId
                ? { ...i, refundStatus: "processing" as const }
                : i,
            );
          } else if (to === "failed") {
            inspections = st.inspections.map((i) =>
              i.id === refund.inspectionId
                ? { ...i, refundStatus: "failed" as const }
                : i,
            );
          }
          const notifs =
            to === "refunded"
              ? [
                  {
                    id: nid("n"),
                    recipientId:
                      st.inspections.find((i) => i.id === refund.inspectionId)?.seekerId ?? "",
                    type: "inspection_refund",
                    title: "Refund completed (demo)",
                    body: `₦${refund.amount.toLocaleString("en-NG")} marked refunded in demo. Not a real bank transfer.`,
                    href: "/payments",
                    read: false,
                    createdAt: now(),
                  },
                ].filter((n) => n.recipientId)
              : [];
          return {
            inspectionRefunds: st.inspectionRefunds.map((r) =>
              r.id === refundId
                ? { ...r, status: to as typeof r.status, updatedAt: now() }
                : r,
            ),
            payments,
            inspections,
            notifications: [...notifs, ...st.notifications],
          };
        });
        return { ok: true };
      },

      markInspectionNotCompleted: (inspectionId) => {
        // MISSED_APPOINTMENT_CLOSURE_POLICY = "manual_simulation"
        const user = get().currentUser();
        if (!user || user.role !== "admin") {
          return { ok: false, error: "Admin simulation only." };
        }
        const ins = get().inspections.find((i) => i.id === inspectionId);
        if (!ins) return { ok: false, error: "Not found." };
        if (
          !["confirmed", "scheduled", "awaiting_property_authorization"].includes(ins.status)
        ) {
          return { ok: false, error: "Not eligible for missed-appointment simulation." };
        }
        if (ins.scheduledAt && new Date(ins.scheduledAt).getTime() > Date.now()) {
          return { ok: false, error: "Scheduled time has not passed yet." };
        }
        set((st) => ({
          inspections: st.inspections.map((i) =>
            i.id === inspectionId
              ? {
                  ...i,
                  status: "no_show" as const,
                  payoutStatus: "not_applicable" as const,
                }
              : i,
          ),
          auditLogs: [
            {
              id: nid("al"),
              actorId: user.id,
              action: "SIMULATION markInspectionNotCompleted",
              target: inspectionId,
              reason: "missed_appointment_closed — policy unresolved",
              createdAt: now(),
            },
            ...st.auditLogs,
          ],
        }));
        get().startRefund(inspectionId, "missed_appointment_closed");
        return { ok: true };
      },

      toggleSave: (propertyId) =>
        set((s) => ({
          savedIds: s.savedIds.includes(propertyId)
            ? s.savedIds.filter((id) => id !== propertyId)
            : [...s.savedIds, propertyId],
        })),
      sendMessage: (conversationId, body, extras) => {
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
        const msg: ChatMessage = {
          id: nid("m"),
          conversationId,
          senderId: user.id,
          body: body.trim() || (extras?.voiceUrl ? "Voice note" : extras?.attachments?.length ? "Attachment" : ""),
          createdAt: now(),
          flagged: Boolean(warned),
          warning: warned,
          attachments: extras?.attachments,
          voiceUrl: extras?.voiceUrl,
          voiceDurationSec: extras?.voiceDurationSec,
          status: "sent",
        };
        set({
          messages: [...s.messages, msg],
          conversations: s.conversations.map((c) =>
            c.id === conversationId
              ? { ...c, circumventionWarnings, restricted, updatedAt: now() }
              : c,
          ),
        });
        return { warned, blocked: restricted && circumventionWarnings >= 3 };
      },
      markConversationRead: (conversationId) => {
        const s = get();
        const user = s.currentUser();
        if (!user) return;
        set({
          conversations: s.conversations.map((c) =>
            c.id === conversationId
              ? {
                  ...c,
                  lastReadAt: { ...(c.lastReadAt ?? {}), [user.id]: now() },
                }
              : c,
          ),
        });
      },
      unreadConversationCount: () => {
        const s = get();
        const user = s.currentUser();
        if (!user) return 0;
        return s.conversations.filter((c) => {
          if (!c.participantIds.includes(user.id)) return false;
          const lastRead = c.lastReadAt?.[user.id];
          const msgs = s.messages.filter((m) => m.conversationId === c.id);
          if (!msgs.length) return false;
          const latestOther = msgs
            .filter((m) => m.senderId !== user.id)
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
          if (!latestOther) return false;
          if (!lastRead) return true;
          return latestOther.createdAt > lastRead;
        }).length;
      },
      startRentalConversation: (propertyId) => {
        const s = get();
        const user = s.currentUser();
        const property = s.properties.find((p) => p.id === propertyId);
        if (!user || !property) return "";
        const other = property.agentId ?? property.landlordId;
        const existing = s.conversations.find(
          (c) =>
            c.context === "rental" &&
            c.propertyId === propertyId &&
            c.participantIds.includes(user.id) &&
            c.participantIds.includes(other),
        );
        if (existing) return existing.id;
        const conv: Conversation = {
          id: nid("cv"),
          context: "rental",
          title: property.title,
          participantIds: [user.id, other],
          propertyId,
          circumventionWarnings: 0,
          restricted: false,
          updatedAt: now(),
        };
        set({ conversations: [conv, ...s.conversations] });
        return conv.id;
      },
      startInspectionInquiry: (propertyId, inspectorId) => {
        const s = get();
        const user = s.currentUser();
        const inspector = s.users.find((u) => u.id === inspectorId);
        if (!user || (user.role !== "student" && user.role !== "seeker"))
          return { ok: false, error: "Students and apartment seekers only." };
        if (!inspector || inspector.role !== "inspector")
          return { ok: false, error: "Inspector not found." };
        // Reuse open conversation for same property + inspector if still unpaid
        const existing = s.conversations.find(
          (cv) =>
            cv.context === "inspection" &&
            cv.propertyId === propertyId &&
            cv.participantIds.includes(user.id) &&
            cv.participantIds.includes(inspectorId),
        );
        if (existing?.inspectionId) {
          const ins = s.inspections.find((i) => i.id === existing.inspectionId);
          if (ins && !["cancelled", "completed", "report_ready", "settled"].includes(ins.status)) {
            return { ok: true, conversationId: existing.id, inspectionId: ins.id };
          }
        }
        const inspection: Inspection = {
          id: nid("ins"),
          propertyId,
          seekerId: user.id,
          inspectorId,
          fee: inspector.inspectionFee ?? 0,
          status: "requested",
          chatUnlocked: true,
          reportStatus: "not_submitted",
          payoutStatus: "not_applicable",
          propertyAuthorizationStatus: "not_required",
          createdAt: now(),
        };
        const conv: Conversation = {
          id: nid("cv"),
          context: "inspection",
          title: `Inspection · ${s.properties.find((p) => p.id === propertyId)?.title ?? "Property"}`,
          participantIds: [user.id, inspectorId],
          propertyId,
          inspectionId: inspection.id,
          circumventionWarnings: 0,
          restricted: false,
          updatedAt: now(),
        };
        const opener = {
          id: nid("m"),
          conversationId: conv.id,
          senderId: user.id,
          body: `Hi ${inspector.displayName?.split(" ")[0] ?? "there"}, I'd like to book an inspection for this property. Can we discuss timing, the inspection fee and any transport cost?`,
          createdAt: now(),
        };
        set({
          inspections: [inspection, ...s.inspections],
          conversations: [conv, ...s.conversations],
          messages: [opener, ...s.messages],
          notifications: [
            {
              id: nid("n"),
              recipientId: inspectorId,
              type: "inspection_request",
              title: "New inspection inquiry",
              body: `${user.displayName} wants to discuss an inspection. Negotiate in chat, then send a formal quote.`,
              href: `/inspector/messages?c=${conv.id}`,
              read: false,
              createdAt: now(),
            },
            ...s.notifications,
          ],
        });
        return { ok: true, conversationId: conv.id, inspectionId: inspection.id };
      },
      bookAndPayInspection: (_propertyId, _inspectorId) => {
        console.warn(
          "[Fanecto] bookAndPayInspection is deprecated; use startInspectionInquiry + quote flow.",
        );
        return "";
      },
      acceptInspection: (inspectionId) => {
        // Legacy seed path only: awaiting_confirmation | paid with captured payment
        const ins = get().inspections.find((i) => i.id === inspectionId);
        if (!ins) return;
        if (ins.status !== "awaiting_confirmation" && ins.status !== "paid") return;
        const hasPay = get().payments.some(
          (p) =>
            p.kind === "inspection" &&
            (p as { inspectionId?: string }).inspectionId === inspectionId &&
            (p.status === "captured" || p.status === "settled"),
        );
        if (!hasPay) return;
        const property = get().properties.find((p) => p.id === ins.propertyId);
        const notifyOwners = [property?.landlordId, property?.agentId].filter(Boolean) as string[];
        set((st) => ({
          inspections: st.inspections.map((i) =>
            i.id === inspectionId
              ? {
                  ...i,
                  status: "awaiting_property_authorization" as const,
                  propertyAuthorizationStatus: "pending" as const,
                  scheduledAt: i.scheduledAt ?? now(),
                }
              : i,
          ),
          notifications: [
            ...notifyOwners.map((rid) => ({
              id: nid("n"),
              recipientId: rid,
              type: "inspection_update",
              title: "Access request",
              body: `Inspector accepted a paid visit for ${property?.title ?? "your listing"}. Approve access if you agree.`,
              href: "/landlord/inspections",
              read: false,
              createdAt: now(),
            })),
            ...st.notifications,
          ],
        }));
      },
      declineInspection: (inspectionId) => {
        const ins = get().inspections.find((i) => i.id === inspectionId);
        if (!ins) return;
        set((st) => ({
          inspections: st.inspections.map((i) =>
            i.id === inspectionId
              ? { ...i, status: "declined" as const, payoutStatus: "not_applicable" as const }
              : i,
          ),
        }));
        const hasPay = get().payments.some(
          (p) =>
            p.kind === "inspection" &&
            (p as { inspectionId?: string }).inspectionId === inspectionId &&
            (p.status === "captured" || p.status === "settled"),
        );
        if (hasPay) get().startRefund(inspectionId, "inspector_decline");
      },
      startRefund: (inspectionId, trigger) => {
        const ins = get().inspections.find((i) => i.id === inspectionId);
        if (!ins) return { ok: false, error: "Inspection not found." };
        const payment = get().payments.find(
          (p) =>
            p.kind === "inspection" &&
            (p as { inspectionId?: string }).inspectionId === inspectionId &&
            (p.status === "captured" || p.status === "settled"),
        );
        const hasReport = ins.reportStatus === "ready";
        const eligible = refundEligibleReason(ins, Boolean(payment), hasReport);
        if (eligible !== "eligible" || !payment) {
          set((st) => ({
            inspections: st.inspections.map((i) =>
              i.id === inspectionId ? { ...i, refundStatus: "not_applicable" as const } : i,
            ),
          }));
          return { ok: false, error: "No refund is due for this inspection." };
        }
        const key = `refund-${inspectionId}-${payment.id}`;
        const existing = get().inspectionRefunds.find(
          (r) => r.idempotencyKey === key && r.status !== "failed",
        );
        if (existing) return { ok: true, refundId: existing.id };
        const refundId = nid("ref");
        const amount = payment.kind === "inspection" ? payment.amount : 0;
        const convId = get().conversations.find((cv) => cv.inspectionId === inspectionId)?.id;
        set((st) => ({
          inspectionRefunds: [
            {
              id: refundId,
              inspectionId,
              paymentId: payment.id,
              amount,
              status: "initiated",
              reason: trigger,
              createdAt: now(),
              updatedAt: now(),
              idempotencyKey: key,
            },
            ...st.inspectionRefunds,
          ],
          inspections: st.inspections.map((i) =>
            i.id === inspectionId
              ? {
                  ...i,
                  refundStatus: "initiated" as const,
                  payoutStatus: "not_applicable" as const,
                }
              : i,
          ),
          messages: convId
            ? [
                {
                  id: nid("m"),
                  conversationId: convId,
                  senderId: "system",
                  body: "Refund started (demo)",
                  createdAt: now(),
                  kind: "system" as const,
                },
                ...st.messages,
              ]
            : st.messages,
          notifications: [
            {
              id: nid("n"),
              recipientId: ins.seekerId,
              type: "inspection_refund",
              title: "Refund started (demo)",
              body: `A refund of ₦${amount.toLocaleString("en-NG")} has started (demo, not a real bank refund).`,
              href: "/payments",
              read: false,
              createdAt: now(),
            },
            {
              id: nid("n"),
              recipientId: ins.inspectorId,
              type: "inspection_refund",
              title: "Student refund in progress",
              body: "This inspection was closed. Student refund is in progress (demo).",
              href: "/inspector/inspections",
              read: false,
              createdAt: now(),
            },
            ...st.notifications,
          ],
        }));
        return { ok: true, refundId };
      },
      approvePropertyAccess: (inspectionId) => {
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
        const convId = get().conversations.find((cv) => cv.inspectionId === inspectionId)?.id;
        set((st) => ({
          inspections: st.inspections.map((i) =>
            i.id === inspectionId
              ? {
                  ...i,
                  status: "confirmed" as const,
                  propertyAuthorizationStatus: "approved" as const,
                  propertyAuthorizationAt: now(),
                  propertyAuthorizationBy: user.id,
                }
              : i,
          ),
          messages: convId
            ? [
                {
                  id: nid("m"),
                  conversationId: convId,
                  senderId: user.id,
                  body: "Access approved",
                  createdAt: now(),
                  kind: "system" as const,
                },
                ...st.messages,
              ]
            : st.messages,
          notifications: [
            {
              id: nid("n"),
              recipientId: ins.seekerId,
              type: "inspection_update",
              title: "Access approved",
              body: "Property access was approved. The inspection can proceed as scheduled.",
              href: convId ? `/messages?c=${convId}` : "/inspections",
              read: false,
              createdAt: now(),
            },
            {
              id: nid("n"),
              recipientId: ins.inspectorId,
              type: "inspection_update",
              title: "Access approved",
              body: "Property access was approved. You may visit as scheduled.",
              href: "/inspector/inspections",
              read: false,
              createdAt: now(),
            },
            ...st.notifications,
          ],
        }));
        return { ok: true };
      },
      declinePropertyAccess: (inspectionId) => {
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
        const convId = get().conversations.find((cv) => cv.inspectionId === inspectionId)?.id;
        set((st) => ({
          inspections: st.inspections.map((i) =>
            i.id === inspectionId
              ? {
                  ...i,
                  status: "access_declined" as const,
                  propertyAuthorizationStatus: "declined" as const,
                  propertyAuthorizationAt: now(),
                  propertyAuthorizationBy: user.id,
                  payoutStatus: "not_applicable" as const,
                }
              : i,
          ),
          messages: convId
            ? [
                {
                  id: nid("m"),
                  conversationId: convId,
                  senderId: user.id,
                  body: "Access was refused",
                  createdAt: now(),
                  kind: "system" as const,
                },
                ...st.messages,
              ]
            : st.messages,
          notifications: [
            {
              id: nid("n"),
              recipientId: ins.seekerId,
              type: "inspection_update",
              title: "Access refused",
              body: "Access was refused. Your refund has started (demo).",
              href: "/payments",
              read: false,
              createdAt: now(),
            },
            {
              id: nid("n"),
              recipientId: ins.inspectorId,
              type: "inspection_update",
              title: "Access refused",
              body: "Property access was declined for this inspection.",
              href: "/inspector/inspections",
              read: false,
              createdAt: now(),
            },
            ...st.notifications,
          ],
        }));
        // Auto-start refund after state update
        get().startRefund(inspectionId, "access_declined");
        return { ok: true };
      },
      suggestInspectionTime: (inspectionId, iso) =>
        set((st) => {
          const ins = st.inspections.find((i) => i.id === inspectionId);
          if (!ins) return st;
          return {
            inspections: st.inspections.map((i) =>
              i.id === inspectionId
                ? {
                    ...i,
                    suggestedScheduledAt: iso,
                    propertyAuthorizationStatus: "reschedule_suggested" as const,
                    status: "awaiting_property_authorization",
                  }
                : i,
            ),
            notifications: [
              {
                id: nid("n"),
                recipientId: ins.inspectorId,
                type: "inspection_update",
                title: "Another time suggested",
                body: "The property owner suggested a different inspection time.",
                href: `/inspector/inspections/${inspectionId}`,
                read: false,
                createdAt: now(),
              },
              {
                id: nid("n"),
                recipientId: ins.seekerId,
                type: "inspection_update",
                title: "Inspection time suggestion",
                body: "A different inspection time was suggested.",
                href: "/inspections",
                read: false,
                createdAt: now(),
              },
              ...st.notifications,
            ],
          };
        }),
      startInspection: (inspectionId) =>
        set((st) => ({
          inspections: st.inspections.map((i) =>
            i.id === inspectionId && (i.status === "confirmed" || i.status === "scheduled")
              ? { ...i, status: "in_progress" }
              : i,
          ),
        })),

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
      completeInspection: (inspectionId, report) => {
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

        const existingPrompt = get().reviewPrompts?.find?.(
          (rp: { interactionId?: string }) => rp.interactionId === inspectionId,
        );
        set((st) => {
          const prompts = Array.isArray((st as { reviewPrompts?: unknown[] }).reviewPrompts)
            ? (st as { reviewPrompts: { id: string; interactionId: string }[] }).reviewPrompts
            : [];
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
                    // F16: eligible, NOT processing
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
            notifications: [
              {
                id: nid("n"),
                recipientId: ins.seekerId,
                type: "inspection_report",
                title: "Inspection report ready",
                body: "Your inspection report is available.",
                href: `/inspections?id=${inspectionId}&view=report`,
                read: false,
                createdAt: now(),
              },
              {
                id: nid("n"),
                recipientId: ins.inspectorId,
                type: "inspection_payout",
                title: "Earnings eligible (demo)",
                body: "Report submitted. Your share is eligible for payout — not a bank transfer yet.",
                href: "/inspector/earnings",
                read: false,
                createdAt: now(),
              },
              ...st.notifications,
            ],
            ...(prompts !== nextPrompts ? { reviewPrompts: nextPrompts } : {}),
          } as Partial<typeof st>;
        });
        return { ok: true };
      },
      requestPayout: (inspectionId) => {
        const user = get().currentUser();
        if (!user || user.role !== "inspector") return { ok: false, error: "Inspectors only." };
        const ins = get().inspections.find((i) => i.id === inspectionId);
        if (!ins || ins.inspectorId !== user.id) return { ok: false, error: "Not found." };
        if (ins.payoutStatus !== "eligible" && ins.reportStatus !== "ready") {
          return { ok: false, error: "Earnings are not eligible yet." };
        }
        if (["cancelled", "access_declined", "declined", "no_show"].includes(ins.status)) {
          return { ok: false, error: "No payout for a closed inspection." };
        }
        if (ins.refundStatus && ins.refundStatus !== "not_applicable") {
          return { ok: false, error: "No payout while a refund is in progress or completed." };
        }
        const acct =
          get().payoutAccounts.find((a) => a.userId === user.id) ??
          get().payoutAccounts.find((a) => a.id === user.payoutAccountId);
        if (!acct) {
          return { ok: false, error: "Add payout details to receive eligible earnings." };
        }
        const payment = get().payments.find(
          (p) =>
            p.kind === "inspection" &&
            (p as { inspectionId?: string }).inspectionId === inspectionId &&
            (p.status === "captured" || p.status === "settled" || p.status === "settlement_pending"),
        ) as { inspectorShare: number } | undefined;
        if (!payment) return { ok: false, error: "No captured payment for this job." };
        const key = `payout-${inspectionId}`;
        const existing = get().payouts.find((p) => p.idempotencyKey === key && p.status !== "failed");
        if (existing) return { ok: false, error: "Payout already requested for this inspection." };
        const payoutId = nid("po");
        set((st) => ({
          payouts: [
            {
              id: payoutId,
              inspectionId,
              inspectorId: user.id,
              amount: payment.inspectorShare,
              payoutAccountId: acct.id,
              status: "processing",
              attempts: [{ at: now(), status: "processing" }],
              idempotencyKey: key,
              createdAt: now(),
              updatedAt: now(),
            },
            ...st.payouts,
          ],
          inspections: st.inspections.map((i) =>
            i.id === inspectionId ? { ...i, payoutStatus: "processing" as const } : i,
          ),
          notifications: [
            {
              id: nid("n"),
              recipientId: user.id,
              type: "inspection_payout",
              title: "Payout processing (demo)",
              body: "Payout request submitted. Not a real bank transfer.",
              href: "/inspector/earnings",
              read: false,
              createdAt: now(),
            },
            ...st.notifications,
          ],
        }));
        return { ok: true };
      },
      advancePayout: (payoutId, to) => {
        const user = get().currentUser();
        if (!user || user.role !== "admin") return { ok: false, error: "Admin only (demo)." };
        const po = get().payouts.find((p) => p.id === payoutId);
        if (!po) return { ok: false, error: "Payout not found." };
        if (to === "paid" && po.status !== "processing") {
          return { ok: false, error: "Only processing payouts can be marked paid." };
        }
        if (to === "failed" && po.status !== "processing") {
          return { ok: false, error: "Only processing payouts can be marked failed." };
        }
        set((st) => ({
          payouts: st.payouts.map((p) =>
            p.id === payoutId
              ? {
                  ...p,
                  status: to,
                  updatedAt: now(),
                  attempts: [...p.attempts, { at: now(), status: to }],
                }
              : p,
          ),
          inspections: st.inspections.map((i) =>
            i.id === po.inspectionId
              ? { ...i, payoutStatus: to === "paid" ? ("paid" as const) : ("failed" as const) }
              : i,
          ),
          notifications: [
            {
              id: nid("n"),
              recipientId: po.inspectorId,
              type: "inspection_payout",
              title: to === "paid" ? "Payout paid (demo)" : "Payout failed (demo)",
              body:
                to === "paid"
                  ? "Demo payout marked paid. Not a real bank transfer."
                  : "Demo payout failed. You can retry from Earnings.",
              href: "/inspector/earnings",
              read: false,
              createdAt: now(),
            },
            ...st.notifications,
          ],
        }));
        return { ok: true };
      },
      rateInspection: (inspectionId, rating, comment) => {
        const user = get().currentUser();
        if (!user) return;
        if (rating < 1 || rating > 5) return;
        const ins = get().inspections.find((i) => i.id === inspectionId);
        if (!ins) return;
        const guard = canRate(ins, user.id);
        if (!guard.ok) return;
        set((st) => ({
          inspections: st.inspections.map((i) =>
            i.id === inspectionId
              ? {
                  ...i,
                  clientRating: rating,
                  ratingSubmitted: true,
                  ratingComment: comment?.trim() || undefined,
                }
              : i,
          ),
        }));
      },
      submitReview: (promptId, rating, text) => {
        const s = get();
        const prompt = s.reviewPrompts.find((p) => p.id === promptId);
        const user = s.currentUser();
        if (!prompt || !user) return;
        const review: Review = {
          id: nid("rv"),
          reviewerId: user.id,
          targetUserId: prompt.targetUserId,
          targetRole: prompt.targetRole,
          interactionId: prompt.interactionId,
          interactionType: prompt.interactionType,
          rating,
          text,
          status: "visible",
          createdAt: now(),
        };
        set({
          reviews: [review, ...s.reviews],
          reviewPrompts: s.reviewPrompts.filter((p) => p.id !== promptId),
          dismissedPrompts: [...s.dismissedPrompts, promptId],
        });
      },
      dismissPrompt: (promptId) =>
        set((s) => ({ dismissedPrompts: [...s.dismissedPrompts, promptId] })),
      submitVerification: (userId) =>
        set((s) => ({
          users: s.users.map((u) =>
            u.id === userId ? { ...u, verificationStatus: "pending" } : u,
          ),
          verifications: [
            {
              id: nid("ver"),
              userId,
              status: "pending",
              submittedAt: now(),
              hasIdOnFile: true,
              phoneOnFile: true,
            },
            ...s.verifications.filter((v) => v.userId !== userId),
          ],
        })),
      saveListingDraft: (draft) => set({ listingDraft: draft }),
      publishListing: (input) => {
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
        const row: Property = {
          ...input,
          id: nid("p"),
          status: "published",
          inspected: false,
          createdAt: now(),
          savedCount: 0,
          landlordId: user.role === "landlord" ? user.id : input.landlordId,
          agentId: user.role === "agent" ? user.id : input.agentId,
        };
        set({ properties: [row, ...s.properties], listingDraft: null });
        return { ok: true, id: row.id };
      },
      updatePropertyStatus: (id, status) =>
        set((s) => ({
          properties: s.properties.map((p) => (p.id === id ? { ...p, status } : p)),
        })),
      updateAvailability: (propertyId, availableUnits, reason) => {
        const s = get();
        const user = s.currentUser();
        if (!user) return { ok: false, error: "Sign in first." };
        const prop = s.properties.find((p) => p.id === propertyId);
        if (!prop) return { ok: false, error: "Property not found." };
        const total = prop.totalUnits ?? 1;
        const next = Math.max(0, Math.min(total, Math.round(availableUnits)));
        const prev = prop.availableUnits ?? total;
        if (next === prev) return { ok: true };
        const entry: AvailabilityChange = {
          id: nid("av"),
          propertyId,
          actorId: user.id,
          previousAvailable: prev,
          newAvailable: next,
          reason,
          createdAt: now(),
        };
        set({
          properties: s.properties.map((p) =>
            p.id === propertyId ? { ...p, availableUnits: next } : p,
          ),
          availabilityChanges: [entry, ...s.availabilityChanges],
          auditLogs: [
            {
              id: nid("al"),
              actorId: user.id,
              action: `availability ${prev} → ${next}`,
              target: propertyId,
              reason: reason,
              createdAt: now(),
            },
            ...s.auditLogs,
          ],
        });
        return { ok: true };
      },

      createPaymentRequest: (input) => {
        const s = get();
        const user = s.currentUser();
        if (!user) return { ok: false, error: "Sign in first." };
        if (user.role !== "landlord" && user.role !== "agent") {
          return { ok: false, error: "Only landlords or agents can send rental payment requests." };
        }
        const property = s.properties.find((p) => p.id === input.propertyId);
        if (!property) return { ok: false, error: "Property not found." };
        const rent = Math.max(0, Math.round(input.annualRent));
        const fee = Math.round(rent * 0.05);
        const commission = input.agentCommission ? Math.round(input.agentCommission) : undefined;
        const total = rent + fee + (commission ?? 0);
        const row: PaymentRequest = {
          id: nid("pr"),
          propertyId: input.propertyId,
          conversationId: input.conversationId,
          fromUserId: user.id,
          toUserId: input.toUserId,
          periodStart: input.periodStart,
          periodEnd: input.periodEnd,
          annualRent: rent,
          fanectoFee: fee,
          agentCommission: commission,
          totalPayable: total,
          notes: input.notes,
          dueDate: input.dueDate,
          status: "awaiting_payment",
          createdAt: now(),
        };
        const notif = {
          id: nid("n"),
          recipientId: input.toUserId,
          title: "Rental payment request",
          body: `${property.title} · ${row.totalPayable.toLocaleString("en-NG")} due`,
          type: "payment" as const,
          href: "/payments",
          read: false,
          createdAt: now(),
        };
        set({
          paymentRequests: [row, ...s.paymentRequests],
          notifications: [notif, ...s.notifications],
        });
        return { ok: true, id: row.id };
      },
      payPaymentRequest: (id) => {
        const s = get();
        const user = s.currentUser();
        if (!user) return { ok: false, error: "Sign in first." };
        const req = s.paymentRequests.find((r) => r.id === id);
        if (!req) return { ok: false, error: "Request not found." };
        if (req.toUserId !== user.id) return { ok: false, error: "This request is not for your account." };
        if (req.status !== "awaiting_payment") return { ok: false, error: "This request is no longer open." };
        const property = s.properties.find((p) => p.id === req.propertyId);
        const payment: Payment = {
          id: nid("pay"),
          kind: "rental",
          propertyId: req.propertyId,
          payerId: user.id,
          landlordId: property?.landlordId ?? req.fromUserId,
          agentId: property?.agentId,
          grossRent: req.annualRent,
          fanectoFee: req.fanectoFee,
          status: "captured",
          createdAt: now(),
          reference: `FCT-RENT-${Math.floor(10000 + Math.random() * 89999)}`,
        };
        set({
          paymentRequests: s.paymentRequests.map((r) =>
            r.id === id ? { ...r, status: "paid" as const, paidAt: now(), paymentId: payment.id } : r,
          ),
          payments: [payment, ...s.payments],
        });
        return { ok: true };
      },

      markNotificationsRead: (userId) =>
        set((s) => ({
          notifications: s.notifications.map((n) =>
            n.recipientId === userId ? { ...n, read: true } : n,
          ),
        })),
      fileReport: (report) =>
        set((s) => ({
          reports: [{ ...report, id: nid("rp"), createdAt: now(), status: "open" }, ...s.reports],
        })),
      adminSetVerification: (userId, status, reason) =>
        set((s) => {
          const actor = s.sessionUserId ?? "u-adaeze";
          return {
            users: s.users.map((u) =>
              u.id === userId ? { ...u, verificationStatus: status } : u,
            ),
            verifications: s.verifications.map((v) =>
              v.userId === userId
                ? { ...v, status, reason, reviewedAt: now(), reviewerId: actor }
                : v,
            ),
            auditLogs: [
              {
                id: nid("au"),
                actorId: actor,
                action: `Verification ${status}`,
                target: userId,
                reason,
                createdAt: now(),
              },
              ...s.auditLogs,
            ],
          };
        }),
      adminToggleFanectoVerified: (userId, award, reason) =>
        set((s) => ({
          users: s.users.map((u) =>
            u.id === userId ? { ...u, fanectoVerified: award } : u,
          ),
          auditLogs: [
            {
              id: nid("au"),
              actorId: s.sessionUserId ?? "u-adaeze",
              action: award ? "Awarded Fanecto Verified" : "Revoked Fanecto Verified",
              target: userId,
              reason,
              createdAt: now(),
            },
            ...s.auditLogs,
          ],
        })),
      adminSuspend: (userId, reason) =>
        set((s) => ({
          users: s.users.map((u) =>
            u.id === userId
              ? { ...u, accountStatus: "suspended", verificationStatus: "suspended" }
              : u,
          ),
          suspensions: [
            {
              id: nid("sus"),
              targetUserId: userId,
              type: "suspended",
              reason,
              actorId: s.sessionUserId ?? "u-adaeze",
              startAt: now(),
              status: "active",
            },
            ...s.suspensions,
          ],
          auditLogs: [
            {
              id: nid("au"),
              actorId: s.sessionUserId ?? "u-adaeze",
              action: "Suspended account",
              target: userId,
              reason,
              createdAt: now(),
            },
            ...s.auditLogs,
          ],
        })),
      adminLift: (userId) =>
        set((s) => ({
          users: s.users.map((u) =>
            u.id === userId ? { ...u, accountStatus: "active" } : u,
          ),
          suspensions: s.suspensions.map((x) =>
            x.targetUserId === userId && x.status === "active" ? { ...x, status: "lifted" } : x,
          ),
        })),
      adminResolveReport: (id, resolution, status) =>
        set((s) => ({
          reports: s.reports.map((r) => (r.id === id ? { ...r, resolution, status } : r)),
        })),
      adminHideReview: (id) =>
        set((s) => ({
          reviews: s.reviews.map((r) => (r.id === id ? { ...r, status: "hidden" } : r)),
        })),
      settlePayment: (id) =>
        set((s) => ({
          payments: s.payments.map((p) =>
            p.id === id ? { ...p, status: "settled", settledAt: now() } : p,
          ),
          inspections: s.inspections.map((i) => {
            const pay = s.payments.find((p) => p.id === id);
            if (pay && pay.kind === "inspection" && pay.inspectionId === i.id) {
              return { ...i, status: "settled" };
            }
            return i;
          }),
          auditLogs: [
            {
              id: nid("au"),
              actorId: s.sessionUserId ?? "u-adaeze",
              action: "Marked settlement complete",
              target: id,
              createdAt: now(),
            },
            ...s.auditLogs,
          ],
        })),
      upsertAgreement: (agreement) =>
        set((s) => {
          const exists = s.agreements.some((a) => a.id === agreement.id);
          return {
            agreements: exists
              ? s.agreements.map((a) => (a.id === agreement.id ? agreement : a))
              : [agreement, ...s.agreements],
          };
        }),
      draftAgreement: (input) => {
        const user = get().currentUser();
        const id = nid("ag");
        const row: AgentAgreement = {
          ...input,
          id,
          status: "sent",
          version: 1,
          landlordAccepted: user?.id === input.landlordId,
          agentAccepted: user?.id === input.agentId,
          createdAt: now(),
          history: [
            {
              at: now(),
              actorId: user?.id ?? "system",
              action: "Created and sent",
            },
          ],
        };
        set((s) => ({
          agreements: [row, ...s.agreements],
          notifications: [
            {
              id: nid("n"),
              recipientId: user?.id === input.landlordId ? input.agentId : input.landlordId,
              type: "agreement",
              title: "Commission agreement sent",
              body: "Review terms. Both parties must accept before it becomes active. Fanecto records this; it does not settle the commission here.",
              href: user?.role === "landlord" ? "/agent/agreements" : "/landlord/agreements",
              read: false,
              createdAt: now(),
            },
            ...s.notifications,
          ],
        }));
        return id;
      },
      proposeAgreementChange: (id, userId, note, commissionValue) =>
        set((s) => ({
          agreements: s.agreements.map((a) =>
            a.id === id
              ? {
                  ...a,
                  commissionValue,
                  status: "negotiating",
                  landlordAccepted: a.landlordId === userId,
                  agentAccepted: a.agentId === userId,
                  version: (a.version ?? 1) + 1,
                  history: [
                    ...a.history,
                    {
                      at: now(),
                      actorId: userId,
                      action: "Proposed a change",
                      note,
                    },
                  ],
                }
              : a,
          ),
        })),
      acceptAgreement: (id, userId) =>
        set((s) => ({
          agreements: s.agreements.map((a) => {
            if (a.id !== id) return a;
            const landlordAccepted = a.landlordAccepted || a.landlordId === userId;
            const agentAccepted = a.agentAccepted || a.agentId === userId;
            const both = landlordAccepted && agentAccepted;
            return {
              ...a,
              landlordAccepted,
              agentAccepted,
              status: both ? "active" : "accepted",
              version: both ? (a.version ?? 1) + 1 : (a.version ?? 1),
              history: [
                ...a.history,
                {
                  at: now(),
                  actorId: userId,
                  action: both ? "Accepted — agreement became active" : "Accepted",
                },
              ],
            };
          }),
        })),
      rejectAgreement: (id, userId, note) =>
        set((s) => ({
          agreements: s.agreements.map((a) =>
            a.id === id
              ? {
                  ...a,
                  status: "rejected",
                  history: [...a.history, { at: now(), actorId: userId, action: "Rejected", note }],
                }
              : a,
          ),
        })),
      endAgreement: (id, userId) =>
        set((s) => ({
          agreements: s.agreements.map((a) =>
            a.id === id
              ? {
                  ...a,
                  status: "ended",
                  history: [...a.history, { at: now(), actorId: userId, action: "Ended" }],
                }
              : a,
          ),
        })),
      revokeAuthorization: (id) =>
        set((s) => ({
          authorizations: s.authorizations.map((a) =>
            a.id === id ? { ...a, status: "revoked" } : a,
          ),
          auditLogs: [
            {
              id: nid("au"),
              actorId: s.sessionUserId ?? "system",
              action: "Revoked agent authorisation",
              target: id,
              createdAt: now(),
            },
            ...s.auditLogs,
          ],
        })),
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

      scheduleInspection: (inspectionId, iso) => {
        set((st) => ({
          inspections: st.inspections.map((i) =>
            i.id === inspectionId
              ? { ...i, scheduledAt: iso, status: i.status === "confirmed" ? i.status : "scheduled" }
              : i,
          ),
        }));
      },
      setInspectionStatus: (inspectionId, status) => {
        set((st) => ({
          inspections: st.inspections.map((i) => (i.id === inspectionId ? { ...i, status } : i)),
        }));
      },
      payRent: (propertyId) => {
        const user = get().currentUser();
        if (!user) return { ok: false, error: "Not signed in." };
        const property = get().properties.find((p) => p.id === propertyId);
        if (!property) return { ok: false, error: "Property not found." };
        const units = property.availableUnits ?? 0;
        if (units <= 0) return { ok: false, error: "This home is no longer available." };
        const fee = rentalFee(property.annualRent);
        const payId = nid("pay");
        const payment = {
          id: payId,
          kind: "rental" as const,
          propertyId,
          payerId: user.id,
          landlordId: property.landlordId,
          agentId: property.agentId,
          grossRent: property.annualRent,
          fanectoFee: fee,
          status: "captured" as const,
          createdAt: now(),
          reference: `FCT-RNT-${Math.floor(10000 + Math.random() * 89999)}`,
        };
        set((st) => ({
          payments: [payment, ...st.payments],
          properties: st.properties.map((p) =>
            p.id === propertyId
              ? { ...p, availableUnits: Math.max(0, (p.availableUnits ?? 0) - 1) }
              : p,
          ),
        }));
        return { ok: true, paymentId: payId };
      },
      createRoommateListing: (listing) => {
        const user = get().currentUser();
        if (!user) return "";
        const id = nid("rm");
        const row = {
          ...listing,
          id,
          creatorId: user.id,
          status: "active" as const,
          createdAt: now(),
        };
        set((st) => ({ roommateListings: [row, ...st.roommateListings] }));
        return id;
      },
      payRoommateConnection: (listingId) => {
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
        const connId = nid("rc");
        const payId = nid("pay");
        const connection = {
          id: connId,
          listingId,
          seekerId: user.id,
          creatorId: listing.creatorId,
          fee: ROOMMATE_CONNECTION_FEE,
          paid: true,
          status: "pending" as const,
          chatUnlocked: true,
          createdAt: now(),
        };
        const payment = {
          id: payId,
          kind: "roommate" as const,
          connectionId: connId,
          payerId: user.id,
          amount: ROOMMATE_CONNECTION_FEE,
          status: "captured" as const,
          createdAt: now(),
          reference: `FCT-RM-${Math.floor(10000 + Math.random() * 89999)}`,
        };
        const conv: Conversation = {
          id: nid("cv"),
          context: "roommate",
          title: listing.title,
          participantIds: [user.id, listing.creatorId],
          roommateListingId: listingId,
          circumventionWarnings: 0,
          restricted: false,
          updatedAt: now(),
        };
        set((st) => ({
          roommateConnections: [connection, ...st.roommateConnections],
          payments: [payment, ...st.payments],
          conversations: [conv, ...st.conversations],
          notifications: [
            {
              id: nid("n"),
              recipientId: listing.creatorId,
              type: "roommate",
              title: "New roommate connection request",
              body: `${user.displayName} paid to connect about "${listing.title}".`,
              href: "/messages",
              read: false,
              createdAt: now(),
            },
            ...st.notifications,
          ],
        }));
        return { ok: true };
      },
      updateRoommateListing: (id, patch) => {
        set((st) => ({
          roommateListings: st.roommateListings.map((l) => (l.id === id ? { ...l, ...patch } : l)),
        }));
      },
      setRoommateListingStatus: (id, status) => {
        set((st) => ({
          roommateListings: st.roommateListings.map((l) => (l.id === id ? { ...l, status } : l)),
        }));
      },
      acceptRoommateConnection: (connectionId) => {
        set((st) => ({
          roommateConnections: st.roommateConnections.map((c) =>
            c.id === connectionId ? { ...c, status: "accepted" as const, chatUnlocked: true } : c,
          ),
        }));
      },
      declineRoommateConnection: (connectionId) => {
        set((st) => ({
          roommateConnections: st.roommateConnections.map((c) =>
            c.id === connectionId
              ? { ...c, status: "declined" as const, chatUnlocked: false }
              : c,
          ),
        }));
      },

      resetDemo: () => set({ ...seed(), sessionUserId: get().sessionUserId }),
    }),
    {
      name: "fanecto-demo-v3",
      skipHydration: true,
      partialize: (s) => ({
        sessionUserId: s.sessionUserId,
        accountCredentials: s.accountCredentials,
        savedIds: s.savedIds,
        users: s.users,
        properties: s.properties,
        inspections: s.inspections,
        payments: s.payments,
        supportTickets: s.supportTickets,
        payoutAccounts: s.payoutAccounts.map((a) => ({
          ...a,
          // Demo only — avoid persisting full NUBAN in localStorage when possible
          accountNumber:
            a.accountNumber.length > 4
              ? `${"*".repeat(a.accountNumber.length - 4)}${a.accountNumber.slice(-4)}`
              : a.accountNumber,
        })),
        payoutConsents: s.payoutConsents,
        inspectionQuotes: s.inspectionQuotes,
        inspectionRefunds: s.inspectionRefunds,
        payouts: s.payouts,
        roommateListings: s.roommateListings,
        roommateConnections: s.roommateConnections,
        agreements: s.agreements,
        authorizations: s.authorizations,
        conversations: s.conversations,
        messages: s.messages,
        reviews: s.reviews,
        reviewPrompts: s.reviewPrompts,
        notifications: s.notifications,
        reports: s.reports,
        suspensions: s.suspensions,
        auditLogs: s.auditLogs,
        verifications: s.verifications,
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
