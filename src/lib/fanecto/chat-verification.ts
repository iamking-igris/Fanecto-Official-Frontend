import type { Role, VerificationStatus } from "./types.ts";

/** Roles that can receive the Fanecto Verified red check. */
export const FANECO_VERIFIED_ROLES = ["agent", "landlord", "inspector"] as const;

const KNOWN_VERIFICATION_STATUSES = new Set<string>([
  "unverified",
  "pending",
  "verified",
  "rejected",
  "suspended",
  "expired",
]);

const KNOWN_ROLES = new Set<string>([
  "student",
  "seeker",
  "landlord",
  "agent",
  "inspector",
  "admin",
]);

/** Payload or store fields that can carry verification state. */
export type ChatVerificationInput = {
  role?: string | null;
  fanecto_verified?: unknown;
  fanectoVerified?: unknown;
  verification_status?: unknown;
  verificationStatus?: unknown;
  identity_verified?: unknown;
  identityVerified?: unknown;
} | null | undefined;

export type ResolvedChatVerification = {
  role: Role | "";
  fanectoVerified: boolean;
  verificationStatus: VerificationStatus;
  identityVerified: boolean;
};

function asBoolean(value: unknown): boolean | undefined {
  return typeof value === "boolean" ? value : undefined;
}

function asStatus(value: unknown): VerificationStatus | undefined {
  if (typeof value !== "string" || !value) return undefined;
  return KNOWN_VERIFICATION_STATUSES.has(value)
    ? (value as VerificationStatus)
    : "unverified";
}

function asRole(value: unknown): Role | "" {
  return typeof value === "string" && KNOWN_ROLES.has(value) ? (value as Role) : "";
}

function readFanecto(source: ChatVerificationInput): boolean | undefined {
  if (!source) return undefined;
  return asBoolean(source.fanecto_verified) ?? asBoolean(source.fanectoVerified);
}

function readStatus(source: ChatVerificationInput): VerificationStatus | undefined {
  if (!source) return undefined;
  const explicit =
    asStatus(source.verification_status) ?? asStatus(source.verificationStatus);
  if (explicit) return explicit;
  const identity =
    asBoolean(source.identity_verified) ?? asBoolean(source.identityVerified);
  if (identity === true) return "verified";
  if (identity === false) return "unverified";
  return undefined;
}

/**
 * Resolve Fanecto / identity verification from a messaging payload, falling
 * back to already-loaded store data. Missing fields become false / unverified.
 * An explicit payload value always wins over the fallback.
 */
export function resolveChatVerification(
  source?: ChatVerificationInput,
  fallback?: ChatVerificationInput,
): ResolvedChatVerification {
  const fanectoVerified = readFanecto(source) ?? readFanecto(fallback) ?? false;
  const verificationStatus =
    readStatus(source) ?? readStatus(fallback) ?? "unverified";
  const role = asRole(source?.role) || asRole(fallback?.role) || "";
  return {
    role,
    fanectoVerified,
    verificationStatus,
    identityVerified: verificationStatus === "verified",
  };
}

/** Fanecto Verified red check: awarded flag plus an eligible provider role. */
export function shouldShowFanectoVerifiedBadge(
  user?: { role?: string | null; fanectoVerified?: boolean | null } | null,
): boolean {
  return Boolean(
    user?.fanectoVerified &&
      user.role &&
      (FANECO_VERIFIED_ROLES as readonly string[]).includes(user.role),
  );
}

/** Compact identity badge: only when identity status is verified. */
export function shouldShowIdentityVerifiedBadge(
  user?: {
    verificationStatus?: string | null;
    identityVerified?: boolean | null;
  } | null,
): boolean {
  return (
    user?.verificationStatus === "verified" || user?.identityVerified === true
  );
}

export type ChatPersonView = {
  id: string;
  displayName: string;
  avatar?: string;
  role: string;
  fanectoVerified: boolean;
  identityVerified: boolean;
  verificationStatus: VerificationStatus;
};

/** Combine a conversation profile with store user data for badge rendering. */
export function mergeChatPerson(
  id: string,
  profile?: {
    displayName?: string;
    avatar?: string;
    role?: string;
    fanectoVerified?: boolean;
    identityVerified?: boolean;
    verificationStatus?: string;
  } | null,
  user?: {
    displayName?: string;
    avatar?: string;
    role?: string;
    fanectoVerified?: boolean;
    verificationStatus?: string;
    identityVerified?: boolean;
  } | null,
  name?: string,
): ChatPersonView | null {
  if (!id) return null;
  if (!profile && !user && !name) return null;
  const verification = resolveChatVerification(profile, user);
  return {
    id,
    displayName:
      profile?.displayName || user?.displayName || name || "Chat participant",
    avatar: profile?.avatar || user?.avatar || "",
    role: verification.role || profile?.role || user?.role || "",
    fanectoVerified: verification.fanectoVerified,
    identityVerified: verification.identityVerified,
    verificationStatus: verification.verificationStatus,
  };
}

export function isMultiPartyConversation(
  participantIds: string[] | undefined,
): boolean {
  return (participantIds?.length ?? 0) > 2;
}

/**
 * Show sender names when more than two people share the thread, or in
 * agreement / inspection chats where several roles can appear.
 */
export function shouldShowMessageSenderName(
  conversation:
    | { participantIds?: string[]; context?: string }
    | undefined,
): boolean {
  if (!conversation) return false;
  if (isMultiPartyConversation(conversation.participantIds)) return true;
  return (
    conversation.context === "agreement" || conversation.context === "inspection"
  );
}
