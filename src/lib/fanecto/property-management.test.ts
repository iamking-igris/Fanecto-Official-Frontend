import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Property } from "./types.ts";
import { AMENITIES, propertyAmenityOptions } from "./constants.ts";
import {
  canDeleteListing,
  canProposeOnListing,
  inquiryGoesToAgent,
  inquiryMessageLabel,
  isAgentInventoryListing,
  listingKindLabel,
} from "./property-management.ts";

function listing(over: Partial<Property> = {}): Property {
  return {
    id: "p1",
    title: "Yaba flat",
    type: "flat",
    bedrooms: 2,
    bathrooms: 1,
    toilets: 1,
    city: "Lagos",
    area: "Yaba",
    state: "Lagos",
    addressHint: "Yaba",
    annualRent: 800000,
    availableFrom: "",
    status: "published",
    inspected: false,
    landlordId: "agent-1",
    description: "",
    amenities: [],
    images: [],
    furnished: "unfurnished",
    createdAt: "2026-12-01T00:00:00Z",
    savedCount: 0,
    ...over,
  };
}

describe("agent inventory", () => {
  it("keeps agent-posted listings even when agent_user_id is missing", () => {
    const row = listing({ landlordId: "agent-1", agentId: undefined, listingKind: "owned" });
    assert.equal(isAgentInventoryListing(row, "agent-1"), true);
    assert.equal(listingKindLabel(row), "Your Listing");
  });

  it("includes handed-over managed listings", () => {
    const row = listing({
      landlordId: "landlord-1",
      agentId: "agent-1",
      listingKind: "managed",
      agentManaged: true,
      management: { id: "agr-1", status: "active", commission: 10, agentId: "agent-1" },
    });
    assert.equal(isAgentInventoryListing(row, "agent-1"), true);
    assert.equal(listingKindLabel(row), "Managed");
    assert.equal(canDeleteListing(row, "agent-1", "agent"), false);
    assert.equal(canDeleteListing(row, "landlord-1", "landlord"), true);
  });

  it("does not treat someone else's listing as inventory", () => {
    const row = listing({ landlordId: "landlord-1", agentId: undefined, listingKind: "listed" });
    assert.equal(isAgentInventoryListing(row, "agent-1"), false);
  });
});

describe("public inquiry routing", () => {
  it("shows Message Agent when inquiry_recipient is agent", () => {
    const row = listing({ inquiryRecipient: "agent", agentManaged: true });
    assert.equal(inquiryGoesToAgent(row), true);
    assert.equal(inquiryMessageLabel(row), "Message Agent");
  });

  it("falls back to agent_managed when inquiry_recipient is absent", () => {
    const row = listing({ agentManaged: true });
    assert.equal(inquiryMessageLabel(row), "Message Agent");
  });

  it("keeps Message Landlord for unmanaged homes", () => {
    const row = listing({ inquiryRecipient: "landlord", agentManaged: false, landlordId: "landlord-1" });
    assert.equal(inquiryMessageLabel(row), "Message Landlord");
  });
});

describe("landlord proposal entry", () => {
  it("uses can_propose_agreement from the listing payload", () => {
    assert.equal(canProposeOnListing(listing({ landlordId: "ll-1", canProposeAgreement: true }), "ll-1"), true);
    assert.equal(canProposeOnListing(listing({ landlordId: "ll-1", canProposeAgreement: false }), "ll-1"), false);
  });

  it("falls back to unmanaged landlord-owned listings", () => {
    const row = listing({ landlordId: "ll-1", agentId: undefined, agentManaged: false });
    assert.equal(canProposeOnListing(row, "ll-1"), true);
    assert.equal(canProposeOnListing(listing({ landlordId: "ll-1", agentId: "agent-1" }), "ll-1"), false);
  });

  it("lets an active agent propose on an unmanaged landlord listing", () => {
    const row = listing({ landlordId: "ll-1", canProposeAgreement: true });
    assert.equal(canProposeOnListing(row, "agent-1", "agent"), true);
    assert.equal(canProposeOnListing(listing({ landlordId: "ll-1", canProposeAgreement: false }), "agent-1", "agent"), false);
  });
});


describe("property amenity choices", () => {
  it("offers the new amenities without retired choices", () => {
    const options = propertyAmenityOptions();
    for (const item of ["Solar light", "Solar pumping", "POP", "Ceiling", "Starlink"]) {
      assert.ok(options.includes(item));
    }
    for (const item of ["Balcony", "Wi-Fi", "Pop ceiling"]) {
      assert.ok(!options.includes(item));
    }
    assert.deepEqual(options, [...AMENITIES]);
  });

  it("preserves legacy selected values when editing and drops them once deselected", () => {
    const selected = ["Wi-Fi", "Balcony", "Pop ceiling", "Parking"];
    const options = propertyAmenityOptions(selected);
    for (const item of selected) assert.ok(options.includes(item));
    assert.equal(options.filter((item) => item === "Parking").length, 1);
    assert.ok(!propertyAmenityOptions(selected.filter((item) => item !== "Balcony")).includes("Balcony"));
    assert.deepEqual(selected, ["Wi-Fi", "Balcony", "Pop ceiling", "Parking"]);
  });
});
