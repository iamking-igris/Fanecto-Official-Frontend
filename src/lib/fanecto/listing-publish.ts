/**
 * Single-flight landlord/agent listing publish.
 *
 * POST /api/v1/properties always inserts a new draft. A second click, a retry
 * after create succeeded, or a timeout that hid a successful create would
 * otherwise leave two identical rows until the landlord deleted one.
 */

import { isApiError } from "../../api/errors.ts";
import * as svcProperties from "../../api/services/properties.ts";
import type {
  PropertyCreateInput,
  PropertyDto,
  PropertyImageDto,
  PropertyUpdateInput,
} from "../../api/services/properties.ts";
import type { Property } from "./types.ts";

export type ListingPublishInput = Omit<
  Property,
  "id" | "createdAt" | "savedCount" | "status" | "inspected"
> & {
  status?: Property["status"];
  imageKeys?: string[];
};

export type ListingPublishResult = {
  ok: boolean;
  error?: string;
  id?: string;
  attachedImages?: number;
  imageErrors?: string[];
  unsupported?: string[];
  /** Mapped server row, present on success so the store can merge it. */
  row?: Property;
};

export interface ListingPublishApi {
  createProperty: (input: PropertyCreateInput) => Promise<PropertyDto>;
  updateProperty: (id: string, patch: PropertyUpdateInput) => Promise<PropertyDto>;
  publishProperty: (id: string) => Promise<PropertyDto>;
  attachPropertyImage: (
    propertyId: string,
    input: { object_key: string; is_cover?: boolean; sort_order?: number },
  ) => Promise<PropertyImageDto>;
  getProperty: (id: string) => Promise<PropertyDto>;
  listMyProperties: () => Promise<PropertyDto[]>;
  toCreateInput: typeof svcProperties.toCreateInput;
  toProperty: typeof svcProperties.toProperty;
}

const defaultApi: ListingPublishApi = {
  createProperty: svcProperties.createProperty,
  updateProperty: svcProperties.updateProperty,
  publishProperty: svcProperties.publishProperty,
  attachPropertyImage: svcProperties.attachPropertyImage,
  getProperty: svcProperties.getProperty,
  listMyProperties: () => svcProperties.listMyProperties(),
  toCreateInput: svcProperties.toCreateInput,
  toProperty: svcProperties.toProperty,
};

/** How far back a timed-out create may be recovered from the caller's inventory. */
export const CREATE_RECOVERY_WINDOW_MS = 5 * 60 * 1000;

let inFlight: Promise<ListingPublishResult> | null = null;
/** Draft created by this wizard visit that has not finished publishing. */
let pendingCreatedId: string | null = null;

export function uniqueById<T extends { id: string }>(rows: T[]): T[] {
  const seen = new Set<string>();
  const unique: T[] = [];
  for (const row of rows) {
    if (seen.has(row.id)) continue;
    seen.add(row.id);
    unique.push(row);
  }
  return unique;
}

/** Synchronous lock so a double-tap cannot enter submit twice before React re-renders. */
export function createSyncLock() {
  let held = false;
  return {
    tryEnter(): boolean {
      if (held) return false;
      held = true;
      return true;
    },
    leave(): void {
      held = false;
    },
    get locked(): boolean {
      return held;
    },
  };
}

export function resetPendingListingPublish(): void {
  if (inFlight) return;
  pendingCreatedId = null;
}

export function pendingListingPublishId(): string | null {
  return pendingCreatedId;
}

function apiErrorText(err: unknown, fallback: string): string {
  if (isApiError(err)) return err.message;
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

function isUncertainCreateFailure(err: unknown): boolean {
  return isApiError(err) && (err.kind === "timeout" || err.kind === "network");
}

function isAlreadyAttached(err: unknown): boolean {
  if (!isApiError(err)) return false;
  return /already attached/i.test(err.message);
}

function createdAtMs(dto: PropertyDto): number {
  const ms = Date.parse(dto.created_at);
  return Number.isFinite(ms) ? ms : 0;
}

/** Newest matching draft from a create whose response never reached the client. */
export function findRecoverableDraft(
  rows: PropertyDto[],
  input: ListingPublishInput,
  now = Date.now(),
): PropertyDto | null {
  const matches = rows.filter((row) => {
    if (row.status !== "draft") return false;
    if (row.title !== input.title) return false;
    if (row.rent_amount !== input.annualRent) return false;
    if (row.area !== input.area) return false;
    const created = createdAtMs(row);
    return created > 0 && now - created <= CREATE_RECOVERY_WINDOW_MS;
  });
  if (matches.length === 0) return null;
  matches.sort((a, b) => createdAtMs(b) - createdAtMs(a));
  return matches[0] ?? null;
}

async function recoverCreatedDraft(
  api: ListingPublishApi,
  input: ListingPublishInput,
): Promise<PropertyDto | null> {
  try {
    const rows = await api.listMyProperties();
    return findRecoverableDraft(rows, input);
  } catch {
    return null;
  }
}

async function ensureDraft(
  api: ListingPublishApi,
  input: ListingPublishInput,
): Promise<PropertyDto> {
  const payload = api.toCreateInput(input);

  if (pendingCreatedId) {
    try {
      return await api.updateProperty(pendingCreatedId, payload);
    } catch (err) {
      if (!(isApiError(err) && err.kind === "not_found")) throw err;
      pendingCreatedId = null;
    }
  }

  try {
    const created = await api.createProperty(payload);
    pendingCreatedId = created.id;
    return created;
  } catch (err) {
    if (!isUncertainCreateFailure(err)) throw err;
    const recovered = await recoverCreatedDraft(api, input);
    if (!recovered) throw err;
    pendingCreatedId = recovered.id;
    return recovered;
  }
}

async function attachImages(
  api: ListingPublishApi,
  propertyId: string,
  keys: string[],
): Promise<{ attached: number; imageErrors: string[] }> {
  const imageErrors: string[] = [];
  let attached = 0;
  for (let i = 0; i < keys.length; i++) {
    try {
      await api.attachPropertyImage(propertyId, {
        object_key: keys[i],
        is_cover: i === 0,
        sort_order: i,
      });
      attached += 1;
    } catch (err) {
      if (isAlreadyAttached(err)) {
        attached += 1;
        continue;
      }
      imageErrors.push(apiErrorText(err, "A photo could not be attached."));
    }
  }
  return { attached, imageErrors };
}

async function runPublish(
  input: ListingPublishInput,
  api: ListingPublishApi,
): Promise<ListingPublishResult> {
  try {
    // Backend flow: POST creates a draft row, POST /publish flips it to
    // published, then each presigned photo is linked by object_key.
    // A retry reuses the draft from this visit instead of inserting another.
    const created = await ensureDraft(api, input);
    const published = input.status === "draft" ? created : await api.publishProperty(created.id);

    const keys = input.imageKeys ?? [];
    const { attached, imageErrors } = await attachImages(api, published.id, keys);

    let row = api.toProperty(published);
    if (attached > 0) {
      try {
        row = api.toProperty(await api.getProperty(published.id));
      } catch {
        // Keep the pre-attach row; the next list load refreshes images.
      }
    }

    pendingCreatedId = null;
    return { ok: true, id: row.id, attachedImages: attached, imageErrors, row };
  } catch (err) {
    return { ok: false, error: apiErrorText(err, "Publishing failed.") };
  }
}

/**
 * Publish once. Concurrent callers share the in-flight promise so two clicks
 * cannot POST two properties.
 */
export function publishListingOnce(
  input: ListingPublishInput,
  api: ListingPublishApi = defaultApi,
): Promise<ListingPublishResult> {
  if (inFlight) return inFlight;
  const pending = runPublish(input, api).finally(() => {
    if (inFlight === pending) inFlight = null;
  });
  inFlight = pending;
  return pending;
}

/** Test-only: drop in-flight and pending draft state between cases. */
export function resetListingPublishStateForTests(): void {
  inFlight = null;
  pendingCreatedId = null;
}
