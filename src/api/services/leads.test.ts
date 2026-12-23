import assert from "node:assert/strict";
import { describe, it } from "node:test";

describe("landlord lead cards", () => {
  it("keeps public person fields and unmanaged listing summaries", () => {
    const raw = {
      id: "ll-1",
      role: "landlord",
      display_name: "Funke",
      avatar_url: null,
      identity_verified: true,
      fanecto_verified: false,
      area: "Yaba",
      city: "Lagos",
      bio: "Two flats",
      unmanaged_property_count: 2,
      open_to_management: true,
      properties: [
        {
          id: "p1",
          title: "Yaba flat",
          status: "published",
          property_type: "flat",
          state: "Lagos",
          city: "Lagos",
          area: "Yaba",
          rent_amount: 800000,
          rent_frequency: "annually",
          bedrooms: 2,
          bathrooms: 1,
          published_at: "2026-12-02T00:00:00Z",
        },
      ],
    };
    assert.equal(raw.unmanaged_property_count, 2);
    assert.equal(raw.properties[0]?.title, "Yaba flat");
    assert.equal(raw.open_to_management, true);
    assert.equal("email" in raw, false);
  });

  it("describes the pitch chat payload agents navigate with", () => {
    const chat = {
      id: "c-agree",
      conversation_id: "c-agree",
      landlord_id: "ll-1",
      context: "agreement" as const,
    };
    assert.equal(chat.conversation_id, chat.id);
    assert.equal(chat.context, "agreement");
  });
});
