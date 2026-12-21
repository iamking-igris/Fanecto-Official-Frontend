/**
 * Roommates service — the ONLY module that talks to `/api/v1/roommates/*`.
 *
 * Contract: `src/api/contracts.ts` (roommates.list/create/update/setStatus/
 * connect/connection.pay/accept/decline are `agreed`). Update and status share
 * `PATCH /roommates/listings/{id}`.
 *
 * The server sets the connection fee and verifies payment after owner approval; `ROOMMATE_CONNECTION_FEE` is display-only.
 */

import { api } from "../client.ts";
import type { RoommateConnection, RoommateListing, RoommateListingStatus } from "@/lib/fanecto/types";

// --- Backend DTOs (verified against app/api/v1/endpoints/roommates.py) -----

export interface ListingDto {
  id: string;
  creator_id: string;
  title: string;
  location: string;
  contribution_ngn: number;
  roommates_wanted: number;
  status: string;
  description: string | null;
  amenities_json: string | null;
  gender_preference: string | null;
  move_in_date: string | null;
  created_at: string;
  display_name: string | null;
  school?: string | null;
  campus?: string | null;
  preferred_area?: string | null;
  housing_type?: string | null;
  /** Poster's own gender. */
  gender?: string | null;
  age?: number | null;
  occupation?: string | null;
  level?: string | null;
  images?: string[] | null;
  creator_avatar_url?: string | null;
  availability_confirmed_at?: string | null;
  availability_reminded_at?: string | null;
}

export interface ConnectionDto {
  id: string;
  listing_id: string;
  seeker_id: string;
  creator_id: string;
  status: string;
  paid: boolean;
  chat_unlocked: boolean;
  conversation_id: string | null;
  expires_at?: string | null;
  listing_title?: string | null;
  seeker_name?: string | null;
  checkout_url?: string | null;
  payment_reference?: string | null;
  payment_status?: string | null;
  payment_provider?: string | null;
  fee?: number | null;
  created_at: string;
}

export interface ListingCreateInput {
  title: string;
  location: string;
  contribution_ngn: number;
  roommates_wanted?: number;
  description?: string;
  /** JSON string — the backend column stores the serialised amenities list. */
  amenities_json?: string;
  gender_preference?: string;
  move_in_date?: string;
  school?: string;
  campus?: string;
  preferred_area?: string;
  housing_type?: string;
  gender?: string;
  age?: number | null;
  occupation?: string;
  level?: string;
  /** Public URLs from `roommate_photo` uploads. Max 8. */
  images?: string[];
}

export type ListingStatusUpdate = "active" | "paused" | "closed";

/** PATCH body. Any content field, plus status for the owner. */
export interface ListingUpdateInput {
  title?: string;
  location?: string;
  contribution_ngn?: number;
  roommates_wanted?: number;
  description?: string | null;
  amenities_json?: string | null;
  gender_preference?: string | null;
  move_in_date?: string | null;
  school?: string | null;
  campus?: string | null;
  preferred_area?: string | null;
  housing_type?: string | null;
  gender?: string | null;
  age?: number | null;
  occupation?: string | null;
  level?: string | null;
  images?: string[];
  status?: ListingStatusUpdate;
}

// --- Mapping ---------------------------------------------------------------

function parseAmenities(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

const LISTING_STATUSES: readonly string[] = ["draft", "active", "paused", "closed"];
const POSTER_GENDERS = new Set(["male", "female", "other"]);
const LOOKING_FOR = new Set(["male", "female", "any"]);

function textOrEmpty(value: string | null | undefined): string {
  return typeof value === "string" ? value.trim() : "";
}

function publicImages(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
    .map((item) => item.trim())
    .slice(0, 8);
}

function optionalAge(value: number | null | undefined): number | undefined {
  if (typeof value !== "number" || !Number.isInteger(value)) return undefined;
  if (value < 16 || value > 100) return undefined;
  return value;
}

/**
 * Backend `ListingOut` → frontend `RoommateListing`.
 * `lookingFor` is `gender_preference`; `gender` is the poster's own.
 * Photos are the public URLs the server stored — never a stock image.
 */
export function toRoommateListing(dto: ListingDto): RoommateListing {
  const preference = dto.gender_preference;
  const gender = dto.gender;
  const avatar = textOrEmpty(dto.creator_avatar_url);
  const age = optionalAge(dto.age);
  return {
    id: dto.id,
    creatorId: dto.creator_id,
    displayName: dto.display_name ?? "",
    title: dto.title,
    school: textOrEmpty(dto.school),
    campus: textOrEmpty(dto.campus),
    location: dto.location,
    preferredArea: textOrEmpty(dto.preferred_area),
    housingType: textOrEmpty(dto.housing_type) || undefined,
    budget: dto.contribution_ngn,
    moveIn: dto.move_in_date ?? "",
    roommatesWanted: dto.roommates_wanted,
    amenities: parseAmenities(dto.amenities_json),
    bio: dto.description ?? "",
    images: publicImages(dto.images),
    gender: gender && POSTER_GENDERS.has(gender) ? (gender as RoommateListing["gender"]) : undefined,
    lookingFor:
      preference && LOOKING_FOR.has(preference)
        ? (preference as RoommateListing["lookingFor"])
        : undefined,
    ...(age !== undefined ? { age } : {}),
    occupation: textOrEmpty(dto.occupation) || undefined,
    level: textOrEmpty(dto.level) || undefined,
    ...(avatar ? { avatarUrl: avatar } : {}),
    status: (LISTING_STATUSES.includes(dto.status) ? dto.status : "active") as RoommateListingStatus,
    createdAt: dto.created_at,
    availabilityConfirmedAt: dto.availability_confirmed_at ?? undefined,
    availabilityRemindedAt: dto.availability_reminded_at ?? undefined,
  };
}

/** Every create field, including blanks, so the server stores what the form sent. */
export function listingCreateBody(listing: {
  title: string;
  location: string;
  budget: number;
  roommatesWanted: number;
  bio?: string;
  amenities?: string[];
  lookingFor?: string;
  moveIn?: string;
  school?: string;
  campus?: string;
  preferredArea?: string;
  housingType?: string;
  gender?: string;
  age?: number;
  occupation?: string;
  level?: string;
  images?: string[];
}): ListingCreateInput {
  return {
    title: listing.title.trim(),
    location: listing.location.trim(),
    contribution_ngn: Math.max(0, Math.round(listing.budget)),
    roommates_wanted: Math.max(1, listing.roommatesWanted || 1),
    description: listing.bio ?? "",
    amenities_json: JSON.stringify(listing.amenities ?? []),
    gender_preference: listing.lookingFor ?? "",
    move_in_date: listing.moveIn ?? "",
    school: listing.school ?? "",
    campus: listing.campus ?? "",
    preferred_area: listing.preferredArea ?? "",
    housing_type: listing.housingType ?? "",
    gender: listing.gender ?? "",
    age: typeof listing.age === "number" ? listing.age : null,
    occupation: listing.occupation ?? "",
    level: listing.level ?? "",
    images: publicImages(listing.images),
  };
}

/** Backend `ConnectionOut` → frontend `RoommateConnection` (fee is display-only). */
export function toRoommateConnection(dto: ConnectionDto): RoommateConnection {
  return {
    id: dto.id,
    listingId: dto.listing_id,
    seekerId: dto.seeker_id,
    creatorId: dto.creator_id,
    fee: dto.fee ?? 0,
    paid: dto.paid,
    chatUnlocked: dto.chat_unlocked,
    status:
      dto.status === "accepted" || dto.status === "declined" || dto.status === "pending" || dto.status === "payment_pending" || dto.status === "payment_review" || dto.status === "approved" || dto.status === "checkout_pending" || dto.status === "expired"
        ? dto.status
        : "pending",
    createdAt: dto.created_at,
    expiresAt: dto.expires_at ?? undefined,
    conversationId: dto.conversation_id ?? undefined,
    listingTitle: dto.listing_title ?? undefined,
    seekerName: dto.seeker_name ?? undefined,
    paymentStatus: dto.payment_status ?? undefined,
  };
}

// --- Operations ------------------------------------------------------------

/** GET /api/v1/roommates/listings — public, active listings only. */
export function listListings(): Promise<ListingDto[]> {
  return api.get<ListingDto[]>("/api/v1/roommates/listings");
}

/** GET /api/v1/roommates/listings?mine=true — the caller's listings, every status. */
export function listMyListings(): Promise<ListingDto[]> {
  return api.get<ListingDto[]>("/api/v1/roommates/listings", { query: { mine: true } });
}

/** POST /api/v1/roommates/listings — seeker creates a listing. */
export function createListing(input: ListingCreateInput): Promise<ListingDto> {
  return api.post<ListingDto>("/api/v1/roommates/listings", input);
}

/** Frontend listing patch → PATCH body. Status other than active/paused/closed is omitted. */
export function toListingPatch(patch: Partial<RoommateListing>): ListingUpdateInput {
  const body: ListingUpdateInput = {};
  if (patch.title !== undefined) body.title = patch.title;
  if (patch.location !== undefined) body.location = patch.location;
  if (patch.budget !== undefined) body.contribution_ngn = Math.max(0, Math.round(patch.budget));
  if (patch.roommatesWanted !== undefined) body.roommates_wanted = patch.roommatesWanted;
  if (patch.bio !== undefined) body.description = patch.bio;
  if (patch.amenities !== undefined) body.amenities_json = JSON.stringify(patch.amenities);
  if (patch.lookingFor !== undefined) body.gender_preference = patch.lookingFor;
  if (patch.moveIn !== undefined) body.move_in_date = patch.moveIn;
  if (patch.school !== undefined) body.school = patch.school;
  if (patch.campus !== undefined) body.campus = patch.campus;
  if (patch.preferredArea !== undefined) body.preferred_area = patch.preferredArea;
  if (patch.housingType !== undefined) body.housing_type = patch.housingType;
  if (patch.gender !== undefined) body.gender = patch.gender;
  if (patch.age !== undefined) body.age = patch.age;
  if (patch.occupation !== undefined) body.occupation = patch.occupation;
  if (patch.level !== undefined) body.level = patch.level;
  if (patch.images !== undefined) body.images = publicImages(patch.images);
  if (patch.status === "active" || patch.status === "paused" || patch.status === "closed") {
    body.status = patch.status;
  }
  return body;
}

/** PATCH /api/v1/roommates/listings/{id} — owner edits content or status. */
export function updateListing(listingId: string, input: ListingUpdateInput): Promise<ListingDto> {
  return api.patch<ListingDto>(
    `/api/v1/roommates/listings/${encodeURIComponent(listingId)}`,
    input,
  );
}

/**
 * POST /api/v1/roommates/listings/{id}/connect — requests a connection.
 * Sends a free request for owner approval.
 */
export function connectToListing(listingId: string): Promise<ConnectionDto> {
  return api.post<ConnectionDto>(
    `/api/v1/roommates/listings/${encodeURIComponent(listingId)}/connect`,
  );
}

/** The seeker can pay only after an owner approves the request. */
export function payConnection(connectionId: string): Promise<ConnectionDto> {
  return api.post<ConnectionDto>(
    `/api/v1/roommates/connections/${encodeURIComponent(connectionId)}/pay`,
  );
}

/**
 * GET /api/v1/roommates/connections — connections where the caller is seeker
 * or listing owner (own rows only; added to close the "who wants to connect
 * with me" read gap — decide already existed).
 */
export function listMyConnections(): Promise<ConnectionDto[]> {
  return api.get<ConnectionDto[]>("/api/v1/roommates/connections");
}

/** POST /api/v1/roommates/connections/{id}/decide — creator accepts/declines. */
export function decideConnection(
  connectionId: string,
  accept: boolean,
): Promise<ConnectionDto> {
  return api.post<ConnectionDto>(
    `/api/v1/roommates/connections/${encodeURIComponent(connectionId)}/decide`,
    { accept },
  );
}

