import { compareTimestamps } from './safe-order.ts';
import type { RoommateConnection, RoommateListing } from "./types";

export function getRoommateConnectionForUser(
  listingId: string,
  seekerId: string,
  connections: RoommateConnection[],
): RoommateConnection | undefined {
  return [...connections]
    .filter((c) => c.listingId === listingId && c.seekerId === seekerId)
    .sort((a, b) => compareTimestamps(a.createdAt, b.createdAt, 'desc'))[0];
}

export function canAccessRoommateChat(connection?: RoommateConnection | null): boolean {
  return Boolean(connection && connection.paid && connection.status === "accepted" && connection.chatUnlocked);
}

/** Availability is controlled by the listing owner, not by paid connections. */
export function hasActiveRoommateReservation(
  _listingId: string,
  _connections: RoommateConnection[],
): boolean {
  return false;
}

export function isRoommateListingAvailableForConnection(
  listing: RoommateListing,
  _connections: RoommateConnection[],
): boolean {
  return listing.status === "active";
}

export function getActiveRoommateConnection(
  listingId: string,
  seekerId: string,
  connections: RoommateConnection[],
): RoommateConnection | undefined {
  return getRoommateConnectionForUser(listingId, seekerId, connections);
}
