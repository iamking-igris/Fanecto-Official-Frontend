/**
 * Roommates service — the ONLY module that talks to `/api/v1/roommates/*`.
 *
 * Contract: `src/api/contracts.ts` (roommates.list/create/connect/
 * connection.pay/accept/decline are `agreed`; roommates.update/setStatus are
 * NOT — see notes there).
 *
 * The ₦3,000 connection fee is charged inline by the connect endpoint
 * (server-verified); `ROOMMATE_CONNECTION_FEE` is display-only.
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

/**
 * Backend `ListingOut` → frontend `RoommateListing`.
 * school / campus have no backend column (neutral empty string); `lookingFor`
 * maps from the stored `gender_preference`; the creator's `display_name` is
 * resolved server-side.
 */
export function toRoommateListing(dto: ListingDto): RoommateListing {
  const preference = dto.gender_preference;
  return {
    id: dto.id,
    creatorId: dto.creator_id,
    displayName: dto.display_name ?? "",
    title: dto.title,
    school: "", // no backend column
    campus: "", // no backend column
    location: dto.location,
    preferredArea: dto.location,
    budget: dto.contribution_ngn,
    moveIn: dto.move_in_date ?? "",
    roommatesWanted: dto.roommates_wanted,
    amenities: parseAmenities(dto.amenities_json),
    bio: dto.description ?? "",
    images: [], // no backend table for listing photos yet
    lookingFor:
      preference === "male" || preference === "female" || preference === "any"
        ? preference
        : undefined,
    status: (LISTING_STATUSES.includes(dto.status) ? dto.status : "active") as RoommateListingStatus,
    createdAt: dto.created_at,
  };
}

/** Backend `ConnectionOut` → frontend `RoommateConnection` (fee is display-only). */
export function toRoommateConnection(dto: ConnectionDto): RoommateConnection {
  return {
    id: dto.id,
    listingId: dto.listing_id,
    seekerId: dto.seeker_id,
    creatorId: dto.creator_id,
    fee: 0, // filled by callers from ROOMMATE_CONNECTION_FEE for display
    paid: dto.paid,
    chatUnlocked: dto.chat_unlocked,
    status:
      dto.status === "accepted" || dto.status === "declined" || dto.status === "pending"
        ? dto.status
        : "pending",
    createdAt: dto.created_at,
  };
}

// --- Operations ------------------------------------------------------------

/** GET /api/v1/roommates/listings — public active listings. */
export function listListings(): Promise<ListingDto[]> {
  return api.get<ListingDto[]>("/api/v1/roommates/listings");
}

/** POST /api/v1/roommates/listings — seeker creates a listing. */
export function createListing(input: ListingCreateInput): Promise<ListingDto> {
  return api.post<ListingDto>("/api/v1/roommates/listings", input);
}

/**
 * POST /api/v1/roommates/listings/{id}/connect — requests a connection.
 * Charges the ₦3,000 fee server-side before creating the connection.
 */
export function connectToListing(listingId: string): Promise<ConnectionDto> {
  return api.post<ConnectionDto>(
    `/api/v1/roommates/listings/${encodeURIComponent(listingId)}/connect`,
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
