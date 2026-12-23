import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  mapAdminDisplay,
  mapAdminQueue,
  mapAdminRecord,
} from "../../api/services/admin.ts";
import {
  cardPrimaryTexts,
  formatAdminDateTime,
  formatAdminNaira,
  humanizeAction,
  humanizeLabel,
  humanizeStatus,
  looksLikeId,
  presentAdminCard,
  primaryTextIsRawId,
  starRating,
} from "./admin-display.ts";

const REVIEW_ID = "3e5587b9-1c2d-4e5f-8a90-1234567890ab";
const PAYMENT_ID = "7c9e6679-7425-40de-944b-e07fc1f90ae7";
const INSPECTION_ID = "0f8fad5b-d9cb-469f-a165-70867728950e";
const AGREEMENT_ID = "1b4e28ba-2fa1-11d2-883f-0016d3cca427";
const AUDIT_ID = "9b2c3d4e-5f60-4789-a012-3456789abcde";
const SEEKER_ID = "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee";
const LANDLORD_ID = "bbbbbbbb-cccc-4ddd-8eee-ffffffffffff";
const PROPERTY_ID = "cccccccc-dddd-4eee-8fff-000000000000";
const INSPECTOR_ID = "dddddddd-eeee-4fff-8000-111111111111";
const AGENT_ID = "eeeeeeee-ffff-4000-8111-222222222222";
const ADMIN_ID = "ffffffff-0000-4111-8222-333333333333";

const seeker = {
  id: SEEKER_ID,
  name: "Ada Okoro",
  email: "ada@example.com",
  role: "seeker",
  avatar_url: null,
};
const landlord = {
  id: LANDLORD_ID,
  name: "Musa Keita",
  email: "musa@example.com",
  role: "landlord",
  avatar_url: null,
};
const inspector = {
  id: INSPECTOR_ID,
  name: "Chioma Eze",
  email: "chioma@example.com",
  role: "inspector",
  avatar_url: null,
};
const agent = {
  id: AGENT_ID,
  name: "Tolu Adebayo",
  email: "tolu@example.com",
  role: "agent",
  avatar_url: null,
};
const adminUser = {
  id: ADMIN_ID,
  name: "Queue Admin",
  email: "admin@example.com",
  role: "admin",
  avatar_url: null,
};
const property = {
  id: PROPERTY_ID,
  title: "Lekki Garden Flat",
  area: "Lekki",
  location: "Lekki, Lagos, Lagos",
  status: "published",
};

const reviewRow = {
  id: REVIEW_ID,
  date: "2026-06-01T12:00:00",
  actions: ["hide"],
  fields: {
    rating: 5,
    comment: "Clear communication",
    hidden: false,
    target_user_id: LANDLORD_ID,
  },
  title: "Ada O. → Musa K. (Landlord)",
  subtitle: "Lekki Garden Flat",
  display: {
    author: seeker,
    reviewer: seeker,
    target: landlord,
    property,
    inspection: null,
    payment: { id: PAYMENT_ID, amount: 150000, kind: "rental", status: "captured" },
    rating: 5,
    comment: "Clear communication",
    hidden: false,
    created_at: "2026-06-01T12:00:00",
    target_role: "landlord",
  },
};

const paymentRow = {
  id: PAYMENT_ID,
  date: "2026-06-01T12:00:00",
  actions: [],
  fields: {
    amount: 150000,
    status: "captured",
    kind: "rental",
    provider: "mock",
    fanecto_fee: 7500,
    payer_id: SEEKER_ID,
    property_id: PROPERTY_ID,
    inspection_id: null,
  },
  title: "₦150,000 rent from Ada O.",
  subtitle: "Lekki Garden Flat",
  display: {
    payer: seeker,
    property,
    inspection: null,
    payment: { id: PAYMENT_ID, amount: 150000, kind: "rental", status: "captured" },
  },
};

const inspectionRow = {
  id: INSPECTION_ID,
  date: "2026-06-01T12:00:00",
  actions: [],
  fields: {
    status: "scheduled",
    property_id: PROPERTY_ID,
    inspector_id: INSPECTOR_ID,
    property_authorization_status: "not_required",
    report_status: "not_submitted",
    payout_status: "not_applicable",
  },
  title: "Lekki Garden Flat",
  subtitle: "Inspector Chioma Eze · Ada Okoro",
  display: {
    property,
    inspector,
    seeker,
    inspection: {
      id: INSPECTION_ID,
      property_title: "Lekki Garden Flat",
      scheduled_at: "2026-06-01T12:00:00",
      status: "scheduled",
    },
  },
};

const agreementRow = {
  id: AGREEMENT_ID,
  date: "2026-06-01T12:00:00",
  actions: [],
  fields: { status: "active", landlord_id: LANDLORD_ID, agent_id: AGENT_ID },
  title: "Landlord Musa K. × Agent Tolu A.",
  subtitle: "Lekki Garden Flat",
  display: { landlord, agent, property },
};

const auditRow = {
  id: AUDIT_ID,
  date: "2026-06-01T12:00:00",
  actions: [],
  fields: {
    actor_id: ADMIN_ID,
    action: "user.status.suspended",
    target: LANDLORD_ID,
    reason: "review",
  },
  title: "Queue Admin · user.status.suspended",
  subtitle: "Musa Keita (Landlord)",
  display: {
    actor: adminUser,
    target: {
      kind: "user",
      id: LANDLORD_ID,
      label: "Musa Keita (Landlord)",
      user: landlord,
    },
  },
};

describe("mapAdminRecord", () => {
  it("maps title, subtitle, and display cards", () => {
    const row = mapAdminRecord(reviewRow);
    assert.equal(row.title, "Ada O. → Musa K. (Landlord)");
    assert.equal(row.subtitle, "Lekki Garden Flat");
    assert.equal(row.display.author?.name, "Ada Okoro");
    assert.equal(row.display.target && "name" in row.display.target ? row.display.target.name : "", "Musa Keita");
    assert.equal(row.display.property?.title, "Lekki Garden Flat");
    assert.equal(row.display.rating, 5);
    assert.equal(row.fields.target_user_id, LANDLORD_ID);
  });

  it("falls back when title, subtitle, and display are missing", () => {
    const row = mapAdminRecord({
      id: PAYMENT_ID,
      date: "2026-06-01T12:00:00",
      actions: ["hide"],
      fields: {
        display_name: "Ada Okoro",
        amount: 150000,
        payer_id: SEEKER_ID,
      },
    });
    assert.equal(row.title, "Ada Okoro");
    assert.equal(row.subtitle, "");
    assert.deepEqual(row.display, mapAdminDisplay(undefined));
    assert.equal(row.fields.payer_id, SEEKER_ID);
  });

  it("never throws on malformed queue payloads", () => {
    const empty = mapAdminRecord(null);
    assert.equal(empty.title, "Record");
    assert.equal(empty.subtitle, "");
    assert.deepEqual(empty.display, {});
    const queue = mapAdminQueue({ items: "nope", total: "x" });
    assert.deepEqual(queue.items, []);
    assert.equal(queue.total, 0);
  });

  it("does not use a raw UUID as the mapped title", () => {
    const row = mapAdminRecord({
      id: REVIEW_ID,
      title: REVIEW_ID,
      fields: { comment: "Clear communication" },
    });
    assert.equal(row.title, "Clear communication");
    assert.equal(looksLikeId(row.title), false);
  });
});

describe("admin display helpers", () => {
  it("humanizes labels, statuses, and actions", () => {
    assert.equal(humanizeLabel("target_user_id"), "Target user id");
    assert.equal(humanizeLabel("fanecto_verified"), "Fanecto Verified");
    assert.equal(humanizeStatus("awaiting_approval"), "Awaiting approval");
    assert.equal(humanizeStatus("not_submitted"), "Not submitted");
    assert.equal(humanizeAction("user.status.suspended"), "Suspended user");
    assert.equal(humanizeAction("reviews.hide"), "Hid review");
  });

  it("formats Naira amounts with the naira sign and grouping", () => {
    assert.equal(formatAdminNaira(150000), "₦150,000");
    assert.equal(formatAdminNaira(7500), "₦7,500");
    assert.equal(formatAdminNaira("bad"), "₦0");
  });

  it("builds a filled star rating out of five", () => {
    const stars = starRating(5);
    assert.equal(stars.filled, 5);
    assert.equal(stars.empty, 0);
    assert.equal(stars.label, "5 out of 5 stars");
    assert.equal(starRating(3.4).filled, 3);
    assert.equal(starRating(null).filled, 0);
  });

  it("formats dates as a readable day and time", () => {
    const label = formatAdminDateTime("2026-12-22T19:16:00");
    assert.match(label, /22 Dec 2026/);
    assert.match(label, /\d{1,2}:\d{2}\s?[AP]M/i);
  });
});

describe("admin card primary text", () => {
  const samples = [
    ["reviews", reviewRow],
    ["payments", paymentRow],
    ["inspections", inspectionRow],
    ["agreements", agreementRow],
    ["audit", auditRow],
  ] as const;

  for (const [kind, raw] of samples) {
    it(`does not use a raw UUID as primary text for ${kind}`, () => {
      const record = mapAdminRecord(raw);
      const texts = cardPrimaryTexts(kind, record);
      assert.ok(texts.length > 0);
      for (const text of texts) {
        assert.equal(looksLikeId(text), false, `${kind} rendered UUID: ${text}`);
        assert.notEqual(text, record.id);
      }
      assert.equal(primaryTextIsRawId(kind, record), false);
    });
  }

  it("falls back to human labels when display is missing", () => {
    const record = mapAdminRecord({
      id: REVIEW_ID,
      date: "2026-06-01T12:00:00",
      actions: ["hide"],
      fields: {
        rating: 4,
        comment: "Clear communication",
        hidden: false,
        target_user_id: LANDLORD_ID,
      },
    });
    const card = presentAdminCard("reviews", record);
    assert.equal(card.comment, "Clear communication");
    assert.equal(looksLikeId(card.title), false);
    assert.notEqual(card.title, REVIEW_ID);
    assert.equal(primaryTextIsRawId("reviews", record), false);
  });

  it("humanizes audit actions on the card title", () => {
    const card = presentAdminCard("audit", mapAdminRecord(auditRow));
    assert.equal(card.title, "Queue Admin · Suspended user");
    assert.match(card.subtitle, /Musa Keita/);
  });
});
