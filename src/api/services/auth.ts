/**
 * Authentication service — the ONLY module that talks to `/api/v1/auth/*`.
 *
 * Contract: see `src/api/contracts.ts` (auth.register, auth.session, auth.login,
 * me.get — all `agreed`) and `docs/integration/INTEGRATION_AUDIT.md`.
 *
 * The backend is authoritative: this module never decides who the user is — it
 * only relays credentials, stores the returned JWT (tab-scoped, see session.ts)
 * and maps the backend's `UserPublic` into the frontend's `User` shape.
 * Unknown/absent profile fields map to neutral defaults (empty strings), never
 * to fabricated content.
 */

import { api } from "../client.ts";
import { setAccessToken } from "../session.ts";
import type { InspectorAvailabilityConfig, Role, User } from "@/lib/fanecto/types";
import type { JourneyGuideStatus } from "@/lib/fanecto/journey-guide";

// --- Backend DTOs (verified against app/schemas/auth.py) --------------------

export interface UserPublicDto {
  id: string;
  email: string;
  role: string;
  display_name: string;
  account_status: string;
  verification_status: string;
  agent_listing_test_mode?: boolean;
  fanecto_verified: boolean;
  /** Added by the integration gap-fill; optional so older payloads still parse. */
  first_name?: string | null;
  last_name?: string | null;
  phone?: string | null;
  avatar_url?: string | null;
  inspector_activated?: boolean;
  inspector_availability?: {
    status: InspectorAvailabilityConfig["status"];
    week: InspectorAvailabilityConfig["week"];
    service_areas: string[];
    updated_at?: string | null;
  } | null;
  bio?: string | null;
  school?: string | null;
  campus?: string | null;
  area?: string | null;
  city?: string | null;
  inspector_fee_min?: number | null;
  inspector_fee_max?: number | null;
  service_areas?: string[] | null;
  created_at?: string | null;
  identity_document_label?: string | null;
  identity_document_on_file?: boolean;
}

export interface TokenResponseDto {
  access_token: string;
  token_type: string;
  user: UserPublicDto;
}

export interface RegisterInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: Role;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface GoogleStartDto {
  configured: boolean;
  message?: string;
  authorization_url?: string;
}

// --- Mapping ----------------------------------------------------------------

const KNOWN_ROLES: readonly string[] = [
  "student",
  "seeker",
  "landlord",
  "agent",
  "inspector",
  "admin",
];

const KNOWN_ACCOUNT_STATUSES = new Set(["active", "suspended", "restricted", "banned"]);
const KNOWN_VERIFICATION_STATUSES = new Set([
  "unverified",
  "pending",
  "verified",
  "rejected",
  "suspended",
  "expired",
]);

function textOrEmpty(value: string | null | undefined): string {
  return typeof value === "string" ? value : "";
}

/** Whole-naira fee, or undefined when the server sent null / omitted it. */
function optionalFee(value: number | null | undefined): number | undefined {
  if (typeof value !== "number" || !Number.isFinite(value)) return undefined;
  return Math.round(value);
}

/**
 * Backend `UserPublic` → frontend `User`.
 *
 * Absent profile strings stay empty — the UI treats those as "not provided".
 * Nothing is invented.
 */
export function toFanectoUser(dto: UserPublicDto): User {
  const fallbackFirst = dto.display_name?.split(" ")[0] ?? "";
  const fallbackLast = dto.display_name?.split(" ").slice(1).join(" ") ?? "";
  const feeMin = optionalFee(dto.inspector_fee_min);
  const feeMax = optionalFee(dto.inspector_fee_max);
  const documentLabel = textOrEmpty(dto.identity_document_label).trim();
  return {
    id: dto.id,
    role: (KNOWN_ROLES.includes(dto.role) ? dto.role : "seeker") as Role,
    firstName: dto.first_name ?? fallbackFirst,
    lastName: dto.last_name ?? fallbackLast,
    displayName: dto.display_name || [dto.first_name, dto.last_name].filter(Boolean).join(" "),
    email: dto.email,
    phone: dto.phone ?? "",
    avatar: dto.avatar_url ?? "",
    city: textOrEmpty(dto.city),
    area: textOrEmpty(dto.area),
    bio: textOrEmpty(dto.bio),
    school: textOrEmpty(dto.school),
    campus: textOrEmpty(dto.campus),
    accountStatus: KNOWN_ACCOUNT_STATUSES.has(dto.account_status)
      ? (dto.account_status as User["accountStatus"])
      : "active",
    verificationStatus: KNOWN_VERIFICATION_STATUSES.has(dto.verification_status)
      ? (dto.verification_status as User["verificationStatus"])
      : "unverified",
    agentListingTestMode: dto.role === "agent" && dto.agent_listing_test_mode === true,
    fanectoVerified: dto.fanecto_verified,
    joinedAt: textOrEmpty(dto.created_at),
    availability: dto.inspector_availability ? {
      status: dto.inspector_availability.status,
      week: dto.inspector_availability.week,
      serviceAreas: dto.inspector_availability.service_areas,
      updatedAt: dto.inspector_availability.updated_at ?? undefined,
    } : undefined,
    serviceAreas: Array.isArray(dto.service_areas)
      ? dto.service_areas
      : dto.inspector_availability?.service_areas,
    feeRangeMin: feeMin,
    feeRangeMax: feeMax,
    identityDocumentLabel: documentLabel || undefined,
    identityDocumentOnFile: dto.identity_document_on_file === true,
  };
}

// --- Operations -------------------------------------------------------------

/** POST /api/v1/auth/register → token + user; token is stored for this tab. */
export async function register(input: RegisterInput): Promise<User> {
  const dto = await api.post<TokenResponseDto>(
    "/api/v1/auth/register",
    {
      email: input.email,
      password: input.password,
      first_name: input.firstName,
      last_name: input.lastName,
      ...(input.phone ? { phone: input.phone } : {}),
      role: input.role,
    },
    { auth: false },
  );
  setAccessToken(dto.access_token);
  return toFanectoUser(dto.user);
}

/** POST /api/v1/auth/login → token + user; token is stored for this tab. */
export async function login(input: LoginInput): Promise<User> {
  const dto = await api.post<TokenResponseDto>(
    "/api/v1/auth/login",
    { email: input.email, password: input.password },
    { auth: false },
  );
  setAccessToken(dto.access_token);
  return toFanectoUser(dto.user);
}

/** GET /api/v1/auth/me — session revalidation. Rejects with ApiError (401 …). */
export async function fetchMe(): Promise<User> {
  const dto = await api.get<UserPublicDto>("/api/v1/auth/me");
  return toFanectoUser(dto);
}

/**
 * Sign out. The backend JWT is stateless (no revoke endpoint — agreed contract
 * `auth.logout`), so signing out means discarding the token locally; the
 * server will reject any replayed token after its 60-minute expiry.
 */
export function logout(): void {
  setAccessToken(null);
}

export interface ProfileUpdateInput {
  firstName?: string;
  lastName?: string;
  phone?: string;
  displayName?: string;
  avatarObjectKey?: string;
  /** Null clears the stored value. */
  bio?: string | null;
  school?: string | null;
  campus?: string | null;
  area?: string | null;
  city?: string | null;
  feeRangeMin?: number | null;
  feeRangeMax?: number | null;
  serviceAreas?: string[];
}

/** JSON body for PATCH /api/v1/auth/me. Only keys the caller set are included. */
export function profileUpdateBody(
  input: ProfileUpdateInput,
): Record<string, string | number | string[] | null> {
  const body: Record<string, string | number | string[] | null> = {};
  if (input.firstName !== undefined) body.first_name = input.firstName;
  if (input.lastName !== undefined) body.last_name = input.lastName;
  if (input.phone !== undefined) body.phone = input.phone;
  if (input.displayName !== undefined) body.display_name = input.displayName;
  if (input.avatarObjectKey !== undefined) body.avatar_object_key = input.avatarObjectKey;
  if (input.bio !== undefined) body.bio = input.bio;
  if (input.school !== undefined) body.school = input.school;
  if (input.campus !== undefined) body.campus = input.campus;
  if (input.area !== undefined) body.area = input.area;
  if (input.city !== undefined) body.city = input.city;
  if (input.feeRangeMin !== undefined) body.inspector_fee_min = input.feeRangeMin;
  if (input.feeRangeMax !== undefined) body.inspector_fee_max = input.feeRangeMax;
  if (input.serviceAreas !== undefined) body.service_areas = input.serviceAreas;
  return body;
}

/**
 * PATCH /api/v1/auth/me — self-service profile edit (agreed `me.update`).
 * Role, email, account_status, verification_status and fanecto_verified are
 * absent from the model and can never be set here. Null clears a nullable
 * profile field. Only the keys the caller passes are transmitted.
 */
export async function updateMe(input: ProfileUpdateInput): Promise<User> {
  const dto = await api.patch<UserPublicDto>("/api/v1/auth/me", profileUpdateBody(input));
  return toFanectoUser(dto);
}

/**
 * POST /api/v1/auth/me/identity-verification — submits for review
 * (agreed `me.verifyIdentity`). `document_object_key` comes from an
 * `id_document` presign/PUT. The backend sets verification_status to
 * "pending" and returns 409 when already verified; the returned user is the
 * server's new state, never constructed client-side.
 */
export async function submitIdentityVerification(input: {
  documentLabel?: string | null;
  documentObjectKey?: string | null;
} = {}): Promise<User> {
  const dto = await api.post<UserPublicDto>("/api/v1/auth/me/identity-verification", {
    document_label: input.documentLabel ?? null,
    ...(input.documentObjectKey ? { document_object_key: input.documentObjectKey } : {}),
  });
  return toFanectoUser(dto);
}

/**
 * POST /api/v1/auth/password/change — `{current_password, new_password}`.
 * Wrong current password is a 400 from the server.
 */
export function changePassword(input: {
  currentPassword: string;
  newPassword: string;
}): Promise<{ ok: true }> {
  return api.post<{ ok: true }>("/api/v1/auth/password/change", {
    current_password: input.currentPassword,
    new_password: input.newPassword,
  });
}

/** Same-tab secret, never sent in an authorization URL. */
const GOOGLE_ATTEMPT_KEY = "fanecto.google.attempt";
export function readGoogleVerifier(): string | null {
  try { return sessionStorage.getItem(GOOGLE_ATTEMPT_KEY); } catch { return null; }
}
export function clearGoogleVerifier() {
  try { sessionStorage.removeItem(GOOGLE_ATTEMPT_KEY); } catch { /* already unavailable */ }
}

export async function startGoogle(intent: "login" | "register", role?: Role): Promise<GoogleStartDto> {
  const verifier = Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, "0")).join("");
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  const challenge = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
  // Fail closed if tab storage is unavailable; transferring a login across
  // browser contexts without the proof would be unsafe.
  sessionStorage.setItem(GOOGLE_ATTEMPT_KEY, verifier);
  try {
    const result = await api.post<GoogleStartDto>("/api/v1/auth/google/start", {
      intent, role: intent === "register" ? role : undefined, browser_challenge: challenge,
    }, { auth: false });
    if (!result.configured || !result.authorization_url) clearGoogleVerifier();
    else {
      const destination = new URL(result.authorization_url);
      if (destination.origin !== "https://accounts.google.com" || destination.pathname !== "/o/oauth2/v2/auth") {
        throw new Error("Unexpected Google sign-in URL.");
      }
    }
    return result;
  } catch (error) {
    clearGoogleVerifier();
    throw error;
  }
}

type GoogleCompleteStatus = "link_required" | "profile_required" | "invalid_password" | "invalid_phone" |
  "expired" | "blocked" | "admin_password" | "registration_required" | "signups_closed" | "link_unavailable" | "retry";
type GoogleCompleteDto = ({ status: "authenticated" } & TokenResponseDto) | { status: GoogleCompleteStatus };
export async function completeGoogle(handoff: string, browserVerifier: string, input: { password?: string; phone?: string } = {}):
  Promise<{ status: "authenticated"; user: User } | { status: GoogleCompleteStatus }> {
  const dto = await api.post<GoogleCompleteDto>("/api/v1/auth/google/complete", {
    handoff, browser_verifier: browserVerifier, ...input,
  }, { auth: false });
  if (dto.status === "authenticated") {
    const user = toFanectoUser(dto.user);
    setAccessToken(dto.access_token);
    clearGoogleVerifier();
    return { status: "authenticated", user };
  }
  if (!["link_required", "profile_required", "invalid_password", "invalid_phone"].includes(dto.status)) clearGoogleVerifier();
  return dto;
}

/** Save an inspector's own schedule and service areas; server is authoritative. */
export async function saveAvailability(config: InspectorAvailabilityConfig): Promise<User> {
  const dto = await api.put<UserPublicDto>("/api/v1/inspections/availability", {
    status: config.status, week: config.week, service_areas: config.serviceAreas,
  });
  return toFanectoUser(dto);
}


export function requestPasswordReset(email: string) {
  return api.post<{ ok: boolean; message: string }>("/api/v1/auth/password/forgot", { email }, { auth: false });
}
export function resetPassword(token: string, password: string) {
  return api.post<{ ok: boolean }>("/api/v1/auth/password/reset", { token, new_password: password }, { auth: false });
}
export function verifyEmail(token: string) {
  return api.post<{ ok: boolean }>("/api/v1/auth/email/verify", { token }, { auth: false });
}
export function resendEmailVerification() {
  return api.post<{ ok: boolean }>("/api/v1/auth/email/resend", {});
}
export interface EmailPreferences { enabled: boolean; verified: boolean; available: boolean }
export function getEmailPreferences() {
  return api.get<EmailPreferences>("/api/v1/auth/email/preferences");
}
export function updateEmailPreferences(enabled: boolean) {
  return api.put<EmailPreferences>("/api/v1/auth/email/preferences", { enabled });
}

// Account-scoped, versioned onboarding. The server is the source of truth.
export function fetchJourneyGuide(signal?: AbortSignal) {
  return api.get<JourneyGuideStatus>("/api/v1/auth/me/journey-guide", { signal });
}

export function advanceJourneyGuide(version: number, step: number, acknowledge: boolean, signal?: AbortSignal) {
  return api.post<JourneyGuideStatus>("/api/v1/auth/me/journey-guide", { version, step, acknowledge }, { signal });
}
