import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mapAdminRecord, toAuditLog } from "./admin.ts";

describe("toAuditLog", () => {
  it("maps id, actor_id, action, target, reason, and created_at", () => {
    const row = toAuditLog({
      id: "au-1",
      actor_id: "admin-1",
      action: "user.suspend",
      target: "user-9",
      reason: "spam",
      created_at: "2026-12-01T00:00:00Z",
    });
    assert.equal(row.id, "au-1");
    assert.equal(row.actorId, "admin-1");
    assert.equal(row.action, "user.suspend");
    assert.equal(row.target, "user-9");
    assert.equal(row.reason, "spam");
    assert.equal(row.createdAt, "2026-12-01T00:00:00Z");
  });

  it("keeps a null actor and a null reason", () => {
    const row = toAuditLog({
      id: "au-2",
      actor_id: null,
      action: "verification.set",
      target: "user-3",
      reason: null,
      created_at: "2026-12-02T00:00:00Z",
    });
    assert.equal(row.actorId, "");
    assert.equal(row.reason, undefined);
    assert.equal(row.target, "user-3");
  });
});

describe("mapAdminRecord", () => {
  it("maps additive title, subtitle, and display fields", () => {
    const row = mapAdminRecord({
      id: "pay-1",
      date: "2026-06-01T12:00:00",
      actions: [],
      fields: { amount: 150000, payer_id: "seeker-id" },
      title: "₦150,000 rent from Ada O.",
      subtitle: "Lekki Garden Flat",
      display: {
        payer: {
          id: "seeker-id",
          name: "Ada Okoro",
          email: "ada@example.com",
          role: "seeker",
          avatar_url: null,
        },
      },
    });
    assert.equal(row.title, "₦150,000 rent from Ada O.");
    assert.equal(row.subtitle, "Lekki Garden Flat");
    assert.equal(row.display.payer?.name, "Ada Okoro");
    assert.equal(row.fields.payer_id, "seeker-id");
  });

  it("falls back when the new display fields are missing", () => {
    const row = mapAdminRecord({
      id: "user-1",
      date: "2026-06-01T12:00:00",
      fields: { display_name: "Musa Keita", role: "landlord" },
      actions: ["suspend"],
    });
    assert.equal(row.title, "Musa Keita");
    assert.equal(row.subtitle, "");
    assert.equal(row.display.user, undefined);
  });
});
