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
import type { Role, User } from "@/lib/fanecto/types";

// --- Backend DTOs (verified against app/schemas/auth.py) --------------------

export interface UserPublicDto {
  id: string;
  email: string;
  role: string;
  display_name: string;
  account_status: string;
  verification_status: string;
  fanecto_verified: boolean;
  /** Added by the integration gap-fill; optional so older payloads still parse. */
  first_name?: string | null;
  last_name?: string | null;
  phone?: string | null;
  avatar_url?: string | null;
  inspector_activated?: boolean;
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
  state?: string;
  code_verifier?: string;
  note?: string;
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

const KNOWN_ACCOUNT_STATUSES = new Set(["active", "suspended", "restricted"]);
const KNOWN_VERIFICATION_STATUSES = new Set([
  "unverified",
  "pending",
  "verified",
  "rejected",
  "suspended",
  "expired",
]);

/**
 * Backend `UserPublic` → frontend `User`.
 *
 * Fields the backend does not carry (city, area, bio, school…) default to
 * empty strings — the UI treats those as "not provided". Nothing is invented.
 */
export function toFanectoUser(dto: UserPublicDto): User {
  const fallbackFirst = dto.display_name?.split(" ")[0] ?? "";
  const fallbackLast = dto.display_name?.split(" ").slice(1).join(" ") ?? "";
  return {
    id: dto.id,
    role: (KNOWN_ROLES.includes(dto.role) ? dto.role : "seeker") as Role,
    firstName: dto.first_name ?? fallbackFirst,
    lastName: dto.last_name ?? fallbackLast,
    displayName: dto.display_name || [dto.first_name, dto.last_name].filter(Boolean).join(" "),
    email: dto.email,
    phone: dto.phone ?? "",
    avatar: dto.avatar_url ?? "",
    city: "",
    area: "",
    bio: "",
    accountStatus: KNOWN_ACCOUNT_STATUSES.has(dto.account_status)
      ? (dto.account_status as User["accountStatus"])
      : "active",
    verificationStatus: KNOWN_VERIFICATION_STATUSES.has(dto.verification_status)
      ? (dto.verification_status as User["verificationStatus"])
      : "unverified",
    fanectoVerified: dto.fanecto_verified,
    joinedAt: "",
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
}

/**
 * PATCH /api/v1/auth/me — self-service profile edit (agreed `me.update`).
 * The backend's ProfileUpdate accepts only first/last name, phone,
 * display_name and avatar_object_key; role, email, account_status,
 * verification_status and fanecto_verified are absent from the model and can
 * never be set here. Only the keys the caller passes are transmitted.
 */
export async function updateMe(input: ProfileUpdateInput): Promise<User> {
  const body: Record<string, string> = {};
  if (input.firstName !== undefined) body.first_name = input.firstName;
  if (input.lastName !== undefined) body.last_name = input.lastName;
  if (input.phone !== undefined) body.phone = input.phone;
  if (input.displayName !== undefined) body.display_name = input.displayName;
  if (input.avatarObjectKey !== undefined) body.avatar_object_key = input.avatarObjectKey;
  const dto = await api.patch<UserPublicDto>("/api/v1/auth/me", body);
  return toFanectoUser(dto);
}

/**
 * POST /api/v1/auth/me/identity-verification — submits for review
 * (agreed `me.verifyIdentity`). The backend sets verification_status to
 * "pending" and returns 409 when already verified; the returned user is the
 * server's new state, never constructed client-side.
 */
export async function submitIdentityVerification(documentLabel?: string): Promise<User> {
  const dto = await api.post<UserPublicDto>("/api/v1/auth/me/identity-verification", {
    document_label: documentLabel ?? null,
  });
  return toFanectoUser(dto);
}

/**
 * GET /api/v1/auth/google — begins the backend's PKCE flow.
 * Returns `{configured:false, message}` when GOOGLE_* env is missing; the UI
 * must surface that honestly instead of faking a Google session.
 */
export function startGoogle(): Promise<GoogleStartDto> {
  return api.get<GoogleStartDto>("/api/v1/auth/google", { auth: false });
}
