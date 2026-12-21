import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  canOpenAvailability,
  emptyAvailabilityConfig,
  resolveAvailability,
  validateSlot,
} from "./inspector-availability.ts";
import type { User } from "./types.ts";

describe("inspector availability", () => {
  it("new inspector resolves to blank schedule", () => {
    const u = { id: "x", serviceAreas: undefined } as User;
    const cfg = resolveAvailability(u);
    assert.equal(cfg.status, "not_configured");
    assert.equal(cfg.week.mon.mode, "unconfigured");
    assert.equal(cfg.week.mon.slots.length, 0);
    assert.equal(cfg.serviceAreas.length, 0);
  });

  it("legacy serviceAreas migrate without inventing hours", () => {
    const u = { id: "x", serviceAreas: ["Yaba"] } as User;
    const cfg = resolveAvailability(u);
    assert.deepEqual(cfg.serviceAreas, ["Yaba"]);
    assert.equal(cfg.week.fri.mode, "unconfigured");
  });

  it("explicitly empty saved service areas do not restore stale areas", () => {
    const u = { id: "x", serviceAreas: ["Yaba"], availability: emptyAvailabilityConfig([]) } as User;
    assert.deepEqual(resolveAvailability(u).serviceAreas, []);
  });

  it("rejects overlapping slots", () => {
    const existing = [{ id: "1", start: "09:00", end: "12:00" }];
    const bad = validateSlot("11:00", "13:00", existing);
    assert.equal(bad.ok, false);
    const good = validateSlot("13:00", "15:00", existing);
    assert.equal(good.ok, true);
  });

  it("cannot open without schedule and areas", () => {
    const cfg = emptyAvailabilityConfig();
    assert.equal(canOpenAvailability(cfg).ok, false);
  });
});

