import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { toCreateInput, toProperty, type PropertyDto } from "./properties.ts";
import { putHeadersForSlot } from "./uploads.ts";
import type { Property } from "../../lib/fanecto/types.ts";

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
    assert.equal(row.photos?.[0]?.thumbUrl, null);
    assert.equal(row.photos?.[0]?.mediumUrl, null);
  });

  it("keeps optional resized image variants and falls back when they are missing", () => {
    const row = toProperty(
      dto({
        images: [
          {
            id: "img-a",
            url: "https://cdn.example/a.jpg",
            is_cover: true,
            sort_order: 0,
            thumb_url: "https://cdn.example/a-thumb.webp",
            medium_url: "https://cdn.example/a-medium.webp",
          },
          {
            id: "img-b",
            url: "https://cdn.example/b.jpg",
            is_cover: false,
            sort_order: 1,
            thumb_url: null,
            mediumUrl: "https://cdn.example/b-medium.webp",
          },
        ],
      }),
    );
    assert.equal(row.photos?.[0]?.thumbUrl, "https://cdn.example/a-thumb.webp");
    assert.equal(row.photos?.[0]?.mediumUrl, "https://cdn.example/a-medium.webp");
    assert.equal(row.photos?.[1]?.thumbUrl, null);
    assert.equal(row.photos?.[1]?.mediumUrl, "https://cdn.example/b-medium.webp");
    assert.equal(row.images[0], "https://cdn.example/a.jpg");
  });

  it("maps agent-management fields used by inventory and public cards", () => {
    const row = toProperty(
      dto({
        owner_user_id: "agent-1",
        agent_user_id: "agent-1",
        listing_kind: "owned",
        agent_managed: false,
        inquiry_recipient: "agent",
        inquiry_user_id: "agent-1",
        can_propose_agreement: false,
        managing_agent: {
          id: "agent-1",
          role: "agent",
          display_name: "Tunde",
          avatar_url: "https://cdn.example/a.png",
          identity_verified: true,
          fanecto_verified: true,
        },
        inquiry_contact: {
          id: "agent-1",
          role: "agent",
          display_name: "Tunde",
          avatar_url: null,
          identity_verified: true,
          fanecto_verified: false,
        },
        landlord: {
          id: "agent-1",
          role: "agent",
          display_name: "Tunde",
          avatar_url: null,
          identity_verified: true,
          fanecto_verified: false,
        },
        management: null,
      }),
    );
    assert.equal(row.listingKind, "owned");
    assert.equal(row.inquiryRecipient, "agent");
    assert.equal(row.managingAgent?.displayName, "Tunde");
    assert.equal(row.inquiryContact?.identityVerified, true);
    assert.equal(row.canProposeAgreement, false);
  });

  it("accepts unpublished without dropping the row to draft", () => {
    assert.equal(toProperty(dto({ status: "unpublished", rented_at: null, rented_by_user_id: null })).status, "unpublished");
  });

  it("maps listing detail fields and leaves unit counts unset when omitted", () => {
    const bare = toProperty(dto());
    assert.equal(bare.totalUnits, undefined);
    assert.equal(bare.availableUnits, undefined);
    assert.equal(bare.serviceCharge, undefined);
    assert.equal(bare.videoUrl, undefined);
    assert.equal(bare.toilets, 0);
    assert.equal(bare.availableFrom, "");
    assert.equal(bare.furnished, "unfurnished");

    const row = toProperty(
      dto({
        total_units: "4",
        available_units: 9,
        toilets: 2,
        service_charge: 50000,
        available_from: "2026-12-01T00:00:00Z",
        furnished: "semi-furnished",
        video_url: " https://example.com/tour.mp4 ",
      }),
    );
    assert.equal(row.totalUnits, 4);
    assert.equal(row.availableUnits, 4);
    assert.equal(row.toilets, 2);
    assert.equal(row.serviceCharge, 50000);
    assert.equal(row.availableFrom, "2026-12-01");
    assert.equal(row.furnished, "semi-furnished");
    assert.equal(row.videoUrl, "https://example.com/tour.mp4");
  });

  it("reads camelCase listing details when snake_case is absent", () => {
    const row = toProperty(
      dto({
        totalUnits: 3,
        availableUnits: 1,
        serviceCharge: 0,
        availableFrom: "2026-11-02",
        videoUrl: "https://example.com/v",
      }),
    );
    assert.equal(row.totalUnits, 3);
    assert.equal(row.availableUnits, 1);
    assert.equal(row.serviceCharge, 0);
    assert.equal(row.availableFrom, "2026-11-02");
    assert.equal(row.videoUrl, "https://example.com/v");
  });

  it("writes snake_case listing details on create and omits blanks", () => {
    const draft: Omit<Property, "id" | "createdAt" | "savedCount" | "status" | "inspected"> = {
      title: "Block of flats",
      type: "flat",
      bedrooms: 2,
      bathrooms: 1,
      toilets: 2,
      city: "Lagos",
      area: "Yaba",
      state: "Lagos",
      addressHint: "12 Hughes Avenue",
      annualRent: 800000,
      serviceCharge: 40000,
      totalUnits: 6,
      availableUnits: 3,
      availableFrom: "2026-12-01",
      landlordId: "user-1",
      description: "Quiet street",
      amenities: ["wifi"],
      images: [],
      furnished: "furnished",
      videoUrl: "https://example.com/tour.mp4",
      rentFrequency: "annually",
    };
    const input = toCreateInput(draft);
    assert.equal(input.total_units, 6);
    assert.equal(input.available_units, 3);
    assert.equal(input.toilets, 2);
    assert.equal(input.service_charge, 40000);
    assert.equal(input.available_from, "2026-12-01");
    assert.equal(input.furnished, "furnished");
    assert.equal(input.video_url, "https://example.com/tour.mp4");

    const blank = toCreateInput({
      ...draft,
      serviceCharge: undefined,
      availableFrom: "",
      videoUrl: undefined,
    });
    assert.equal(blank.service_charge, undefined);
    assert.equal(blank.available_from, undefined);
    assert.equal(blank.video_url, undefined);
    assert.equal(blank.total_units, 6);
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
