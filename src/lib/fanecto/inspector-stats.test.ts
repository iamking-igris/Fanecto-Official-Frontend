import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { selectInspectorStats, smoothedRating, sortInspectors } from "./inspector-stats.ts";
import type { User } from "./types.ts";

const insp = (id: string, over: Partial<User> = {}): User =>
  ({
    id,
    role: "inspector",
    firstName: id,
    lastName: "X",
    displayName: id,
    email: "",
    phone: "",
    avatar: "",
    city: "Lagos",
    area: "Yaba",
    bio: "",
    accountStatus: "active",
    verificationStatus: "unverified",
    fanectoVerified: false,
    joinedAt: "2026-01-01",
    ...over,
  }) as User;

describe("selectInspectorStats", () => {
  it("null rating when no reviews", () => {
    const s = selectInspectorStats(insp("a"), [], []);
    assert.equal(s.averageRating, null);
    assert.equal(s.isNew, true);
  });
  it("adds seed baseline completed", () => {
    const s = selectInspectorStats(insp("a", { completedInspections: 5 }), [], []);
    assert.equal(s.completedCount, 5);
    assert.equal(s.isNew, false);
  });
});

describe("sortInspectors", () => {
  it("most experienced orders by completedCount", () => {
    const a = insp("a", { completedInspections: 2 });
    const b = insp("b", { completedInspections: 10 });
    const stats = new Map([
      ["a", selectInspectorStats(a, [], [])],
      ["b", selectInspectorStats(b, [], [])],
    ]);
    const ordered = sortInspectors([a, b], "most_experienced", stats);
    assert.equal(ordered[0].id, "b");
  });
});

describe("smoothedRating", () => {
  it("unreviewed gets prior", () => {
    assert.equal(smoothedRating(null, 0), 4.0);
  });
});
