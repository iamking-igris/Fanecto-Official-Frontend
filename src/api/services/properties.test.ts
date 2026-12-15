import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { toProperty, type PropertyDto } from "./properties.ts";
import { putHeadersForSlot } from "./uploads.ts";

function dto(over: Partial<PropertyDto> = {}): PropertyDto {
  return {
    id: "prop-1",
    owner_user_id: "user-1",
    agent_user_id: null,
    title: "Yaba flat",
    property_type: "flat",
    status: "rented",
    state: "Lagos",
    city: "Lagos",
    area: "Yaba",
    rent_amount: 800000,
    rent_frequency: "annually",
    latitude: 6.5,
    longitude: 3.3,
    formatted_address: "12 Hughes Ave, Yaba",
    google_place_id: "place-1",
    verification_status: "unverified",
    description: "Quiet street",
    address_line: "12 Hughes Avenue",
    bedrooms: 2,
    bathrooms: 1,
    amenities: ["wifi"],
    images: [
      { id: "img-b", url: "https://cdn.example/b.jpg", is_cover: false, sort_order: 1 },
      { id: "img-a", url: "https://cdn.example/a.jpg", is_cover: true, sort_order: 0 },
    ],
    inspected: false,
    last_inspected_at: null,
    created_at: "2026-12-01T00:00:00Z",
    published_at: "2026-12-02T00:00:00Z",
    rented_by_user_id: "student-1",
    rented_at: "2026-12-15T22:00:00Z",
    deleted_at: null,
    ...over,
  };
}

describe("property mapping", () => {
  it("keeps rented fields, photo ids, and sort order", () => {
    const row = toProperty(dto());
    assert.equal(row.status, "rented");
    assert.equal(row.rentedByUserId, "student-1");
    assert.equal(row.rentedAt, "2026-12-15T22:00:00Z");
    assert.equal(row.deletedAt, null);
    assert.equal(row.rentFrequency, "annually");
    assert.deepEqual(
      row.photos?.map((photo) => photo.id),
      ["img-a", "img-b"],
    );
    assert.equal(row.photos?.[0]?.isCover, true);
    assert.equal(row.images[0], "https://cdn.example/a.jpg");
  });

  it("accepts unpublished without dropping the row to draft", () => {
    assert.equal(toProperty(dto({ status: "unpublished", rented_at: null, rented_by_user_id: null })).status, "unpublished");
  });
});

describe("upload put headers", () => {
  it("sends only Content-Type to R2", () => {
    assert.deepEqual(
      putHeadersForSlot("r2", { "Content-Type": "image/jpeg", "x-amz-checksum-crc32": "abcd" }, "image/png"),
      { "Content-Type": "image/jpeg" },
    );
  });

  it("keeps local slot headers such as the size cap", () => {
    assert.deepEqual(
      putHeadersForSlot("local", { "Content-Type": "image/jpeg", "X-Max-Bytes": "8000000" }, "image/jpeg"),
      { "Content-Type": "image/jpeg", "X-Max-Bytes": "8000000" },
    );
  });
});
