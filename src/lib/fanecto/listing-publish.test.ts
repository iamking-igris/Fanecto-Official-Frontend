import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";

import { ApiError } from "../../api/errors.ts";
import type { PropertyDto, PropertyImageDto } from "../../api/services/properties.ts";
import { toCreateInput, toProperty } from "../../api/services/properties.ts";
import {
  createSyncLock,
  findRecoverableDraft,
  pendingListingPublishId,
  publishListingOnce,
  resetListingPublishStateForTests,
  resetPendingListingPublish,
  uniqueById,
  type ListingPublishApi,
  type ListingPublishInput,
} from "./listing-publish.ts";

function dto(over: Partial<PropertyDto> = {}): PropertyDto {
  return {
    id: "prop-1",
    owner_user_id: "landlord-1",
    agent_user_id: null,
    title: "Bright self-contain",
    property_type: "self-contain",
    status: "draft",
    state: "Lagos",
    city: "Lagos",
    area: "Yaba",
    rent_amount: 800000,
    rent_frequency: "annually",
    verification_status: "unverified",
    description: "Quiet street",
    address_line: "12 Hughes Avenue",
    bedrooms: 1,
    bathrooms: 1,
    amenities: ["Prepaid meter"],
    images: [],
    inspected: false,
    last_inspected_at: null,
    created_at: new Date().toISOString(),
    published_at: null,
    ...over,
  };
}

function input(over: Partial<ListingPublishInput> = {}): ListingPublishInput {
  return {
    title: "Bright self-contain",
    type: "self-contain",
    bedrooms: 1,
    bathrooms: 1,
    toilets: 1,
    city: "Lagos",
    area: "Yaba",
    state: "Lagos",
    addressHint: "12 Hughes Avenue",
    annualRent: 800000,
    availableFrom: "",
    landlordId: "landlord-1",
    description: "Quiet street",
    amenities: ["Prepaid meter"],
    images: [],
    furnished: "unfurnished",
    imageKeys: ["img-a", "img-b", "img-c", "img-d"],
    ...over,
  };
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function fakeApi(options?: {
  createDelayMs?: number;
  failPublishOnce?: boolean;
  timeoutCreateOnce?: boolean;
}) {
  const rows: PropertyDto[] = [];
  let creates = 0;
  let updates = 0;
  let publishes = 0;
  let failPublish = Boolean(options?.failPublishOnce);
  let timeoutCreate = Boolean(options?.timeoutCreateOnce);
  const attached = new Map<string, Set<string>>();

  const api: ListingPublishApi = {
    toCreateInput,
    toProperty,
    async createProperty(payload) {
      creates += 1;
      if (options?.createDelayMs) await delay(options.createDelayMs);
      const row = dto({
        id: `prop-${creates}`,
        title: payload.title,
        area: payload.area,
        rent_amount: payload.rent_amount,
        status: "draft",
        created_at: new Date().toISOString(),
      });
      rows.push(row);
      if (timeoutCreate) {
        timeoutCreate = false;
        throw new ApiError({ kind: "timeout", message: "The request took too long.", status: null });
      }
      return row;
    },
    async updateProperty(id, patch) {
      updates += 1;
      const row = rows.find((item) => item.id === id);
      if (!row) throw new ApiError({ kind: "not_found", message: "Property not found", status: 404 });
      if (patch.title) row.title = patch.title;
      return row;
    },
    async publishProperty(id) {
      publishes += 1;
      if (failPublish) {
        failPublish = false;
        throw new ApiError({ kind: "server", message: "Publishing failed.", status: 500 });
      }
      const row = rows.find((item) => item.id === id);
      if (!row) throw new ApiError({ kind: "not_found", message: "Property not found", status: 404 });
      row.status = "published";
      row.published_at = new Date().toISOString();
      return { ...row };
    },
    async attachPropertyImage(propertyId, body) {
      const keys = attached.get(propertyId) ?? new Set<string>();
      if (keys.has(body.object_key)) {
        throw new ApiError({ kind: "validation", message: "Image already attached", status: 422 });
      }
      keys.add(body.object_key);
      attached.set(propertyId, keys);
      const image: PropertyImageDto = {
        id: `${propertyId}-${body.object_key}`,
        url: `https://cdn.example/${body.object_key}.jpg`,
        is_cover: Boolean(body.is_cover),
        sort_order: body.sort_order ?? 0,
      };
      const row = rows.find((item) => item.id === propertyId);
      if (row) row.images = [...row.images, image];
      return image;
    },
    async getProperty(id) {
      const row = rows.find((item) => item.id === id);
      if (!row) throw new ApiError({ kind: "not_found", message: "Property not found", status: 404 });
      return { ...row, images: [...row.images] };
    },
    async listMyProperties() {
      return rows.map((row) => ({ ...row, images: [...row.images] }));
    },
  };

  return {
    api,
    rows,
    creates: () => creates,
    updates: () => updates,
    publishes: () => publishes,
  };
}

afterEach(() => {
  resetListingPublishStateForTests();
});

describe("listing publish lock", () => {
  it("lets only the first synchronous submit enter", () => {
    const lock = createSyncLock();
    assert.equal(lock.tryEnter(), true);
    assert.equal(lock.tryEnter(), false);
    assert.equal(lock.locked, true);
    lock.leave();
    assert.equal(lock.tryEnter(), true);
  });
});

describe("listing publish", () => {
  it("saves a server draft with photos without attempting publication", async () => {
    const fake = fakeApi();
    const result = await publishListingOnce({...input(), status: "draft"}, fake.api);
    assert.equal(result.ok, true);
    assert.equal(fake.rows[0]?.status, "draft");
    assert.equal(result.attachedImages, 4);
  });

  it("creates one property when publish is called twice at once", async () => {
    const fake = fakeApi({ createDelayMs: 30 });
    const payload = input();
    const [first, second] = await Promise.all([
      publishListingOnce(payload, fake.api),
      publishListingOnce(payload, fake.api),
    ]);

    assert.equal(first.ok, true);
    assert.equal(second.ok, true);
    assert.equal(first.id, second.id);
    assert.equal(fake.creates(), 1);
    assert.equal(fake.rows.length, 1);
    assert.equal(fake.rows[0]?.status, "published");
  });

  it("retries the same draft after publish fails instead of creating another", async () => {
    const fake = fakeApi({ failPublishOnce: true });
    const payload = input();

    const failed = await publishListingOnce(payload, fake.api);
    assert.equal(failed.ok, false);
    assert.equal(fake.creates(), 1);
    assert.equal(pendingListingPublishId(), "prop-1");

    const retried = await publishListingOnce(payload, fake.api);
    assert.equal(retried.ok, true);
    assert.equal(retried.id, "prop-1");
    assert.equal(fake.creates(), 1);
    assert.equal(fake.updates(), 1);
    assert.equal(fake.rows.length, 1);
    assert.equal(fake.rows[0]?.status, "published");
  });

  it("recovers a draft created by a timed-out POST instead of inserting a duplicate", async () => {
    const fake = fakeApi({ timeoutCreateOnce: true });
    const result = await publishListingOnce(input(), fake.api);

    assert.equal(result.ok, true);
    assert.equal(result.id, "prop-1");
    assert.equal(fake.creates(), 1);
    assert.equal(fake.rows.length, 1);
    assert.equal(fake.rows[0]?.status, "published");
  });

  it("keeps one row in inventory after publish and a mine-list refresh", async () => {
    const fake = fakeApi();
    const result = await publishListingOnce(input(), fake.api);
    assert.equal(result.ok, true);
    assert.ok(result.row);

    const mine = uniqueById((await fake.api.listMyProperties()).map(toProperty));
    const merged = uniqueById([result.row!, ...mine]);
    assert.equal(merged.length, 1);
    assert.equal(merged[0]?.id, result.id);
    assert.equal(merged.filter((row) => row.title === "Bright self-contain").length, 1);
  });

  it("starts a new create after the wizard abandons a failed publish", async () => {
    const fake = fakeApi({ failPublishOnce: true });
    await publishListingOnce(input(), fake.api);
    resetPendingListingPublish();
    assert.equal(pendingListingPublishId(), null);

    const second = await publishListingOnce(input({ title: "Another home" }), fake.api);
    assert.equal(second.ok, true);
    assert.equal(fake.creates(), 2);
    assert.equal(fake.rows.length, 2);
  });
});

describe("inventory dedupe", () => {
  it("drops repeated ids from a mine list", () => {
    const rows = uniqueById([
      { id: "a", title: "One" },
      { id: "a", title: "One again" },
      { id: "b", title: "Two" },
    ]);
    assert.deepEqual(
      rows.map((row) => row.id),
      ["a", "b"],
    );
  });

  it("matches only a recent draft with the same title, rent, and area", () => {
    const now = Date.parse("2026-12-23T12:00:00Z");
    const recovered = findRecoverableDraft(
      [
        dto({
          id: "old",
          created_at: "2026-12-23T11:00:00Z",
        }),
        dto({
          id: "fresh",
          created_at: "2026-12-23T11:59:00Z",
        }),
        dto({
          id: "other-title",
          title: "Different",
          created_at: "2026-12-23T11:59:30Z",
        }),
      ],
      input(),
      now,
    );
    assert.equal(recovered?.id, "fresh");
  });
});
