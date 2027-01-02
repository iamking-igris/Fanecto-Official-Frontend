export type Role =
  | "student"
  | "seeker"
  | "landlord"
  | "agent"
  | "inspector"
  | "admin";

export type AccountStatus = "active" | "suspended" | "restricted" | "banned";

export type VerificationStatus =
  | "unverified"
  | "pending"
  | "verified"
  | "rejected"
  | "suspended"
  | "expired";

export type PropertyType =
  | "self-contain"
  | "mini-flat"
  | "studio"
  | "flat"
  | "shared-room"
  | "duplex"
  | "bungalow";

export type PropertyStatus =
  | "draft"
  | "pending"
  | "published"
  | "unpublished"
  | "reserved"
  | "rented"
  | "unavailable"
  | "archived"
  | "deleted";

/** A photo already attached to a listing. Order is `sortOrder`, cover is a flag. */
export interface PropertyPhoto {
  id: string;
  url: string;
  isCover: boolean;
  sortOrder: number;
  /** ~480px WebP card/thumbnail variant. Absent until the backend ships it. */
  thumbUrl?: string | null;
  /** ~1280px WebP gallery/detail variant. Absent until the backend ships it. */
  mediumUrl?: string | null;
}

/** Public person card used on listings, inquiries, and agreements. */
export interface PublicPerson {
  id: string;
  role: string;
  displayName: string;
  avatarUrl: string | null;
  identityVerified: boolean;
  fanectoVerified: boolean;
}

export type ListingKind = "owned" | "managed" | "listed";
export type InquiryRecipient = "agent" | "landlord";

/** Management agreement snapshot on a listing. Public cards omit private terms. */
export interface PropertyManagement {
  id: string;
  status: string;
  commission?: number;
  responsibilities?: string;
  landlordId?: string;
  agentId?: string;
  propertyId?: string;
  version?: number;
  proposerId?: string;
  landlord?: PublicPerson | null;
  agent?: PublicPerson | null;
}

export type InspectionStatus =
  | "requested"
  | "payment_pending"
  | "paid"
  | "awaiting_confirmation"
  | "awaiting_property_authorization"
  | "confirmed"
  | "scheduled"
  | "in_progress"
  | "completed"
  | "report_ready"
  | "settlement_pending"
  | "settled"
  | "declined"
  | "access_declined"
  | "cancelled"
  | "no_show"
  | "disputed";

export type PropertyAuthorizationStatus =
  | "not_required"
  | "pending"
  | "approved"
  | "declined"
  | "reschedule_suggested";

export type InspectionRescheduleStatus = "none" | "pending" | "accepted";

export type InspectionReportStatus = "not_submitted" | "draft" | "ready";
export type InspectionPayoutStatus =
  | "not_applicable"
  | "pending"
  | "eligible"
  | "processing"
  | "paid"
  | "failed"
  | "on_hold";

export type PaymentKind = "rental" | "inspection" | "roommate";

export type PaymentStatus =
  | "initiated"
  | "processing"
  | "captured"
  | "settlement_pending"
  | "settled"
  | "failed"
  | "cancelled"
  | "refunded"
  | "disputed";

export type AgreementStatus =
  | "draft"
  | "sent"
  | "negotiating"
  | "accepted"
  | "active"
  | "ended"
  | "rejected";

export type RoommateListingStatus = "draft" | "active" | "paused" | "closed";
/** @deprecated use RoommateListingStatus / RoommateConnectionStatus */
export type RoommateStatus = RoommateListingStatus | RoommateConnectionStatus | "connected" | "connection_requested";
export type RoommateConnectionStatus = "payment_pending" | "payment_review" | "pending" | "approved" | "checkout_pending" | "accepted" | "declined" | "expired";

export type ConversationContext = "rental" | "inspection" | "roommate" | "agreement" | "support";

export type ReviewTarget = "landlord" | "agent" | "inspector";

export interface NotificationPreferences {
  emailTransactional: boolean;
  emailMarketing: boolean;
  pushMessages: boolean;
  pushPayments: boolean;
  pushInspections: boolean;
}

export interface SupportTicket {
  id: string;
  userId: string;
  category: string;
  subject: string;
  description: string;
  relatedRef?: string;
  status: "submitted" | "in_review" | "resolved";
  createdAt: string;
}

export interface User {
  id: string;
  role: Role;
  firstName: string;
  lastName: string;
  displayName: string;
  email: string;
  phone: string;
  avatar: string;
  city: string;
  area: string;
  bio: string;
  accountStatus: AccountStatus;
  verificationStatus: VerificationStatus;
  /** Server-authorized testing capability, not an identity verification badge. */
  agentListingTestMode?: boolean;
  fanectoVerified: boolean;
  school?: string;
  campus?: string;
  rating?: number;
  reviewCount?: number;
  joinedAt: string;
  serviceAreas?: string[];
  inspectionFee?: number;
  completedInspections?: number;
  notificationPreferences?: NotificationPreferences;
  /** Active payout account id for inspectors */
  payoutAccountId?: string;
  experienceYears?: number;
  inspectionTypes?: string[];
  onboardingGuideDismissed?: boolean;
  /** Structured weekly availability — undefined means never configured */
  availability?: InspectorAvailabilityConfig;
  /** Optional public indicative fee range (₦). Both blank = not published. Null clears it. */
  feeRangeMin?: number | null;
  feeRangeMax?: number | null;
  /** First-time inspector welcome seen */
  welcomeSeen?: boolean;
  /** Product tour completed or skipped */
  tourCompleted?: boolean;
  /** Optional checklist dismiss after required setup */
  onboardingCardDismissed?: boolean;
  /** Mock identity submission timestamp */
  identitySubmittedAt?: string;
  identityDocumentLabel?: string;
  /** True when the server has an identity document object on file. */
  identityDocumentOnFile?: boolean;
  identityReviewNote?: string;
}

export interface Property {
  id: string;
  title: string;
  type: PropertyType;
  bedrooms: number;
  bathrooms: number;
  toilets: number;
  city: string;
  area: string;
  state: string;
  addressHint: string;
  /** Public map pin set by the landlord or agent. Required for published listings. */
  latitude?: number;
  longitude?: number;
  /**
   * Google's canonical address. Separate from `addressHint`, which is the
   * text the landlord typed or accepted. Editing the input does not clear this.
   */
  formattedAddress?: string;
  /** Place id of the suggestion the landlord picked. Cleared when the pin moves. */
  googlePlaceId?: string;
  /** Read-only kilometres from a lat/lng/radius_km search. Absent otherwise. */
  distanceKm?: number;
  /**
   * The landlord pressed "Use this pin" for the current coordinates. Wizard
   * state only — the backend has no column for it, and the wizard refuses to
   * continue or publish until it is true.
   */
  locationConfirmed?: boolean;
  annualRent: number;
  serviceCharge?: number;
  totalUnits?: number;
  availableUnits?: number;
  availableFrom: string;
  status: PropertyStatus;
  inspected: boolean;
  lastInspectedAt?: string;
  landlordId: string;
  agentId?: string;
  /** True only after a landlord listing is handed over via an active agreement. */
  agentManaged?: boolean;
  ownerAuthorityApproved?: boolean;
  managingAgent?: PublicPerson | null;
  inquiryRecipient?: InquiryRecipient;
  inquiryUserId?: string | null;
  inquiryContact?: PublicPerson | null;
  /** Viewer-relative: owned (self-posted), managed (handed over), or listed. */
  listingKind?: ListingKind;
  canProposeAgreement?: boolean;
  management?: PropertyManagement | null;
  landlord?: PublicPerson | null;
  description: string;
  amenities: string[];
  /** Gallery URLs in `sort_order`. The cover may not be first — use `photos`. */
  images: string[];
  /** Server image rows, including ids for cover, delete, and reorder. */
  photos?: PropertyPhoto[];
  /** Set only while `status` is `rented`. */
  rentedByUserId?: string | null;
  rentedAt?: string | null;
  /** Null on every listing a normal GET returns. Delete is the call that sets it. */
  deletedAt?: string | null;
  publishedAt?: string | null;
  /** Backend `rent_frequency`, e.g. annually, quarterly, monthly. */
  rentFrequency?: string;
  videoUrl?: string;
  furnished: "furnished" | "semi-furnished" | "unfurnished";
  createdAt: string;
  savedCount: number;
}

export interface AvailabilityChange {
  id: string;
  propertyId: string;
  actorId: string;
  previousAvailable: number;
  newAvailable: number;
  reason?: string;
  createdAt: string;
}

export interface InspectionEvidencePhoto {
  id: string;
  url: string;
  category: string;
}

export interface InspectionReport {
  roomsChecked: string[];
  conditionSummary: string;
  utilities: string;
  visibleIssues: string[];
  listingVsObserved: string;
  notes: string;
  evidence: string[];
  disclaimer: string;
  completedAt?: string;
  propertyType?: string;
  generalCondition?: string;
  matchesListing?: string;
  accessible?: string;
  water?: {
    status?: string;
    source?: string;
    availability?: string;
    pressure?: string;
    notes?: string;
  };
  electricity?: {
    available?: string;
    condition?: string;
    backup?: string;
    meter?: string;
    fittings?: string;
    notes?: string;
  };
  interior?: {
    living?: Record<string, string>;
    bedroom?: Record<string, string>;
    kitchen?: Record<string, string>;
    bathroom?: Record<string, string>;
  };
  environment?: {
    drainage?: string;
    roadAccess?: string;
    floodingSigns?: string;
    noise?: string;
    general?: string;
  };
  security?: {
    access?: string;
    gate?: string;
    surroundings?: string;
    featuresObserved?: string;
  };
  presentDuring?: string;
  photos?: InspectionEvidencePhoto[];
  /** Durable private object keys. URLs are only for preview/display. */
  evidenceKeys?: string[];
  videoKey?: string;
  mediaUnavailable?: { legacy: number; temporary: number };
  videoUrl?: string;
  isDraft?: boolean;
}

export interface InspectionPropertySummary {
  id: string;
  title: string;
  area: string;
  city: string;
  images: string[];
  listingAvailable: boolean;
}

export interface Inspection {
  propertySummary?: InspectionPropertySummary;
  seekerName?: string;
  inspectorName?: string;
  conversationId?: string;
  latestQuoteId?: string;
  quotedAmounts?: { fanecto: number; inspector: number };
  id: string;
  propertyId: string;
  seekerId: string;
  inspectorId: string;
  fee: number;
  status: InspectionStatus;
  scheduledAt?: string;
  paidAt?: string;
  chatUnlocked: boolean;
  report?: InspectionReport;
  reportStatus?: InspectionReportStatus;
  payoutStatus?: InspectionPayoutStatus;
  propertyAuthorizationStatus?: PropertyAuthorizationStatus;
  suggestedScheduledAt?: string;
  suggestedDate?: string;
  suggestedTime?: string;
  suggestedByUserId?: string;
  suggestedByRole?: string;
  suggestedNote?: string;
  rescheduleStatus?: InspectionRescheduleStatus;
  canSuggestTime?: boolean;
  canAcceptSuggestedTime?: boolean;
  canChatInspector?: boolean;
  inspectorConversationId?: string;
  submittedAt?: string;
  completedAt?: string;
  refundStatus?: RefundStatus;
  cancellationReason?: string;
  cancelledAt?: string;
  cancelledBy?: string;
  cancelled?: boolean;
  canCancel?: boolean;
  fullRefundIfCancelled?: boolean;
  refundEligible?: boolean;
  refundAmount?: number;
  /** Student's rating for THIS inspection (0 = not rated) */
  clientRating?: number;
  ratingSubmitted?: boolean;
  ratingComment?: string;
  createdAt: string;
}

export interface RentalTransaction {
  id: string;
  kind: "rental";
  propertyId: string;
  payerId: string;
  landlordId: string;
  agentId?: string;
  grossRent: number;
  test?: boolean;
  fanectoFee: number;
  status: PaymentStatus;
  createdAt: string;
  settledAt?: string;
  reference: string;
}

export interface InspectionPayment {
  id: string;
  kind: "inspection";
  test?: boolean;
  inspectionId: string;
  payerId: string;
  inspectorId: string;
  amount: number;
  fanectoShare: number;
  inspectorShare: number;
  status: PaymentStatus;
  createdAt: string;
  settledAt?: string;
  reference: string;
  quoteId?: string;
  failureReason?: string;
  refundedAt?: string;
}

export interface RoommatePayment {
  id: string;
  kind: "roommate";
  test?: boolean;
  connectionId: string;
  payerId: string;
  amount: number;
  status: PaymentStatus;
  createdAt: string;
  reference: string;
}


export type RentFrequency = "monthly" | "quarterly" | "annually";

export type RentObligationStatus = "upcoming" | "due" | "overdue" | "paid" | "cancelled";

/** Confirmed student tenancy — required before showing rent schedules. */
export interface Tenancy {
  id: string;
  propertyId: string;
  tenantId: string;
  landlordId: string;
  agentId?: string;
  annualRent: number;
  frequency: RentFrequency;
  /** ISO date-only preferred */
  startDate: string;
  status: "active" | "ended";
}

export interface RentObligation {
  id: string;
  tenancyId: string;
  propertyId: string;
  tenantId: string;
  /** Label for period e.g. Oct 2026 */
  periodLabel: string;
  periodStart: string;
  periodEnd: string;
  /** Due date ISO */
  dueDate: string;
  amount: number;
  frequency: RentFrequency;
  status: RentObligationStatus;
}


/** Inspector payout destination — mock only; never treat as bank-verified without provider. */
export type PayoutAccountStatus =
  | "not_started"
  | "incomplete"
  | "awaiting_confirmation"
  | "ready_for_review"
  | "verified"
  | "action_required";

export interface PayoutAccount {
  id: string;
  userId: string;
  bankName: string;
  /** Full number stored only in demo; UI must mask */
  accountNumber: string;
  accountName: string;
  /** Simulated name-resolution result for demo */
  resolvedAccountName?: string;
  status: PayoutAccountStatus;
  consentVersion?: string;
  consentAt?: string;
  updatedAt: string;
}

export interface PayoutConsentRecord {
  id: string;
  userId: string;
  payoutAccountId: string;
  consentVersion: string;
  consentText: string;
  confirmed: boolean;
  createdAt: string;
  resolvedAccountName?: string;
  bankName: string;
  /** Masked account for audit display */
  accountNumberMasked: string;
}

export type RefundStatus =
  | "not_applicable"
  | "eligible"
  | "initiated"
  | "processing"
  | "refunded"
  | "failed"
  | "under_review";

export interface Payout {
  id: string;
  inspectionId: string;
  earningId?: string;
  inspectorId: string;
  amount: number;
  payoutAccountId?: string;
  status: "eligible" | "processing" | "paid" | "failed";
  attempts: { at: string; status: string; reason?: string }[];
  idempotencyKey: string;
  createdAt: string;
  updatedAt: string;
}

export interface InspectionRefund {
  id: string;
  inspectionId: string;
  paymentId?: string;
  amount: number;
  status: RefundStatus;
  reason: string;
  createdAt: string;
  updatedAt: string;
  /** Mock idempotency key */
  idempotencyKey: string;
}

/** Inspector-created structured quote (authoritative payment request for inspections). */
export type InspectionQuoteStatus =
  | "draft"
  | "awaiting_student"
  | "accepted"
  | "declined"
  | "superseded"
  | "payment_pending"
  | "paid"
  | "cancelled";

export interface InspectionQuote {
  id: string;
  inspectionId: string;
  conversationId?: string;
  propertyId: string;
  inspectorId: string;
  studentId: string;
  scheduledAt: string;
  inspectionFee: number;
  transportFee: number;
  otherFee: number;
  otherLabel?: string;
  totalPayable: number;
  fanectoShare: number;
  inspectorShare: number;
  note?: string;
  status: InspectionQuoteStatus;
  supersededBy?: string;
  createdAt: string;
  respondedAt?: string;
  /** 1-based version per inspection */
  version?: number;
  withdrawnAt?: string;
  /** Quote expires at this ISO time. Student cannot accept after. */
  expiresAt?: string;
  acceptedAt?: string;
  paymentId?: string;
}

export interface PaymentRequest {
  id: string;
  propertyId: string;
  conversationId?: string;
  fromUserId: string;
  toUserId: string;
  periodStart: string;
  periodEnd: string;
  annualRent: number;
  fanectoFee: number;
  agentCommission?: number;
  managementParticipant?: boolean;
  totalPayable: number;
  notes?: string;
  dueDate: string;
  status: "awaiting_acceptance" | "awaiting_payment" | "paid" | "cancelled" | "declined" | "expired" | "refunded" | "review_required" | "superseded";
  propertyTitle?: string;
  providerName?: string;
  tenantName?: string;
  months?: number;
  renewalOf?: string;
  deposit: number;
  netRent?: number;
  acceptedAt?: string;
  reservedUntil?: string;
  reference?: string;
  test: boolean;
  checkoutMode: "mock" | "paystack_test" | "paystack" | "disabled";
  createdAt: string;
  paidAt?: string;
  paymentId?: string;
}

export type Payment = RentalTransaction | InspectionPayment | RoommatePayment;

export interface RoommateListing {
  id: string;
  creatorId: string;
  displayName: string;
  title: string;
  school: string;
  campus: string;
  location: string;
  preferredArea: string;
  housingType?: string;
  budget: number;
  moveIn: string;
  roommatesWanted: number;
  /** Hostel amenities only — no lifestyle/dating fields */
  amenities: string[];
  bio: string;
  /** Housing / room photos */
  images: string[];
  gender?: "male" | "female" | "other";
  lookingFor?: "male" | "female" | "any";
  age?: number;
  occupation?: string;
  level?: string;
  avatarUrl?: string;
  status: RoommateListingStatus;
  createdAt: string;
  availabilityConfirmedAt?: string;
  availabilityRemindedAt?: string;
}

export interface RoommateConnection {
  id: string;
  listingId: string;
  seekerId: string;
  creatorId: string;
  fee: number;
  paid: boolean;
  /** Only true after owner accepts and payment is verified */
  chatUnlocked: boolean;
  status: RoommateConnectionStatus;
  createdAt: string;
  expiresAt?: string;
  conversationId?: string;
  listingTitle?: string;
  seekerName?: string;
  paymentStatus?: string;
}

export interface AgentAgreement {
  id: string;
  landlordId: string;
  agentId: string;
  propertyIds: string[];
  commissionType: "percent" | "amount";
  commissionValue: number;
  paymentBasis: string;
  paymentTiming: string;
  responsibilities: string;
  additionalTerms: string;
  startDate: string;
  endDate?: string;
  status: AgreementStatus;
  version?: number;
  history: { at: string; actorId: string; action: string; note?: string }[];
  landlordAccepted: boolean;
  agentAccepted: boolean;
  createdAt: string;
}

export interface Authorization {
  id: string;
  landlordId: string;
  agentId: string;
  propertyIds: string[];
  status: "active" | "revoked" | "pending";
  createdAt: string;
}

export type ChatProfile = Pick<User, "id" | "displayName" | "avatar" | "role" | "joinedAt" | "fanectoVerified"> & {
  identityVerified: boolean;
  verificationStatus?: VerificationStatus;
};

export interface Conversation {
  id: string;
  context: ConversationContext;
  title: string;
  participantIds: string[];
  propertyId?: string;
  inspectionId?: string;
  roommateListingId?: string;
  agreementId?: string;
  circumventionWarnings: number;
  restricted: boolean;
  updatedAt: string;
  /** Caller's last-read ISO timestamp. Null when they have never opened it. */
  lastReadAt?: string | null;
  peerReads?: Record<string, string | null>;
  participantProfiles?: Record<string, ChatProfile>;
  participantNames?: Record<string, string>;
  pinnedMessage?: MessagePreview;
  /** Unread messages for the caller, from the conversation list. */
  unreadCount?: number;
}

export interface ChatAttachment {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  /** Local object URL for mock preview only — not a server URL */
  previewUrl?: string;
  file?: File;
  duration?: number;
  messageId?: string;
  conversationId?: string;
  attachmentIndex?: number;
  kind: "image" | "document" | "audio" | "other";
}

export interface MessagePreview {
  id: string;
  senderId: string;
  body: string;
  kind: string;
}

export interface ChatCaseReference {
  id: string;
  source: "dispute" | "support";
  type: "report" | "dispute" | "support";
  subject: string;
  status: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  createdAt: string;
  flagged?: boolean;
  warning?: string;
  attachments?: ChatAttachment[];
  /** Voice note duration in seconds */
  voiceDurationSec?: number;
  /** Local object URL for mock audio playback */
  voiceUrl?: string;
  status?: "sending" | "sent" | "failed";
  /** Structured message kinds for inspection workflow */
  kind?: "text" | "quote" | "system" | "rent";
  quoteId?: string;
  caseReference?: ChatCaseReference;
  replyTo?: MessagePreview;
  likeCount?: number;
  likedByMe?: boolean;
  /** Public sender card when the messages API includes one. */
  sender?: ChatProfile;
}

export interface Review {
  id: string;
  reviewerId: string;
  targetUserId: string;
  targetRole: ReviewTarget;
  interactionId: string;
  interactionType: "rental" | "inspection";
  rating: number;
  text: string;
  status: "visible" | "reported" | "hidden";
  createdAt: string;
}

export interface AppNotification {
  id: string;
  recipientId: string;
  type: string;
  title: string;
  body: string;
  href?: string;
  read: boolean;
  createdAt: string;
}

export interface UserReport {
  id: string;
  reporterId: string;
  targetType: "property" | "user" | "review" | "message";
  targetId: string;
  reason: string;
  status: "open" | "reviewing" | "resolved" | "dismissed";
  resolution?: string;
  createdAt: string;
}

export interface Suspension {
  id: string;
  targetUserId: string;
  type: "suspended" | "restricted";
  reason: string;
  actorId: string;
  startAt: string;
  endAt?: string;
  status: "active" | "lifted";
}

export interface AuditLog {
  id: string;
  actorId: string;
  action: string;
  target: string;
  reason?: string;
  createdAt: string;
}

export interface VerificationRecord {
  id: string;
  userId: string;
  status: VerificationStatus;
  submittedAt?: string;
  reviewedAt?: string;
  reviewerId?: string;
  reason?: string;
  hasIdOnFile: boolean;
  phoneOnFile: boolean;
}

export const INSPECTION_DISCLAIMER =
  "This report records what the inspector physically observed at the property. It is not a legal title search, ownership confirmation, or government record verification.";

/** Inspector weekly availability — blank until the inspector configures it. */
export type DayKey = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

export type InspectorAvailabilityStatus = "not_configured" | "paused" | "open";

export interface AvailabilityTimeSlot {
  id: string;
  /** HH:mm 24h */
  start: string;
  /** HH:mm 24h */
  end: string;
}

export type DayAvailabilityMode = "unconfigured" | "unavailable" | "available";

export interface DayAvailability {
  mode: DayAvailabilityMode;
  /** Preserved when mode is unavailable so pause-day does not destroy hours */
  slots: AvailabilityTimeSlot[];
}

export interface InspectorAvailabilityConfig {
  status: InspectorAvailabilityStatus;
  week: Record<DayKey, DayAvailability>;
  /** Prefer this list; mirrored to User.serviceAreas for discovery */
  serviceAreas: string[];
  updatedAt?: string;
}


