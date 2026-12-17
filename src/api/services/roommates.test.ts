import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { listingCreateBody, toRoommateListing, type ListingDto } from "./roommates.ts";

function dto(over: Partial<ListingDto> = {}): ListingDto {
  return {
    id: "rm-1",
    creator_id: "user-1",
    title: "Mini-flat",
    location: "Yaba, Lagos",
    contribution_ngn: 400000,
    roommates_wanted: 1,
    status: "active",
    description: "Quiet flat",
    amenities_json: JSON.stringify(["Wi-Fi"]),
    gender_preference: "any",
    move_in_date: "2026-11-01",
    created_at: "2026-12-01T00:00:00Z",
    display_name: "Ada Okonkwo",
    ...over,
  };
}

describe("toRoommateListing", () => {
  it("maps the new listing fields and the creator avatar", () => {
    const row = toRoommateListing(
      dto({
        school: "UNILAG",
        campus: "Akoka",
        preferred_area: "Yaba",
        housing_type: "Mini-flat",
        gender: "female",
        age: 21,
        occupation: "Student",
        level: "200 Level",
        images: ["https://cdn.example/a.jpg", "https://cdn.example/b.jpg"],
        creator_avatar_url: "https://cdn.example/ada.jpg",
      }),
    );
    assert.equal(row.school, "UNILAG");
    assert.equal(row.campus, "Akoka");
    assert.equal(row.preferredArea, "Yaba");
    assert.equal(row.housingType, "Mini-flat");
    assert.equal(row.gender, "female");
    assert.equal(row.age, 21);
    assert.equal(row.occupation, "Student");
    assert.equal(row.level, "200 Level");
    assert.deepEqual(row.images, ["https://cdn.example/a.jpg", "https://cdn.example/b.jpg"]);
    assert.equal(row.avatarUrl, "https://cdn.example/ada.jpg");
    assert.equal(row.lookingFor, "any");
  });

  it("does not invent a stock photo when images are missing", () => {
    const row = toRoommateListing(dto({ images: null, creator_avatar_url: null }));
    assert.deepEqual(row.images, []);
    assert.equal(row.avatarUrl, undefined);
    assert.equal(row.school, "");
    assert.equal(row.preferredArea, "");
  });
});

describe("listingCreateBody", () => {
  it("sends every content field and caps images at 8", () => {
    const body = listingCreateBody({
      title: " Mini-flat ",
      location: " Yaba ",
      budget: 400000.4,
      roommatesWanted: 1,
      bio: "Quiet",
      amenities: ["Wi-Fi"],
      lookingFor: "female",
      moveIn: "2026-11-01",
      school: "UNILAG",
      campus: "Akoka",
      preferredArea: "Yaba",
      housingType: "Mini-flat",
      gender: "female",
      age: 21,
      occupation: "Student",
      level: "200 Level",
      images: Array.from({ length: 9 }, (_, i) => `https://cdn.example/${i}.jpg`),
    });
    assert.equal(body.title, "Mini-flat");
    assert.equal(body.school, "UNILAG");
    assert.equal(body.campus, "Akoka");
    assert.equal(body.preferred_area, "Yaba");
    assert.equal(body.housing_type, "Mini-flat");
    assert.equal(body.gender, "female");
    assert.equal(body.age, 21);
    assert.equal(body.occupation, "Student");
    assert.equal(body.level, "200 Level");
    assert.equal(body.gender_preference, "female");
    assert.equal(body.images?.length, 8);
  });
});
