import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { toAuditLog } from "./admin.ts";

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
