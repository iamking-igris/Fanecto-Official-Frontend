import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { countdownLabel, daysUntil } from "./rent-schedule.ts";

describe("rent countdown", () => {
  it("daysUntil computes difference", () => {
    const now = new Date("2026-10-01T12:00:00.000Z").getTime();
    assert.equal(daysUntil("2026-10-15", now), 14);
  });
  it("tones by provisional thresholds", () => {
    assert.equal(countdownLabel(32).tone, "green");
    assert.equal(countdownLabel(9).tone, "yellow");
    assert.equal(countdownLabel(2).tone, "red");
    assert.equal(countdownLabel(0).text, "Due today");
    assert.ok(countdownLabel(-4).text.includes("Overdue"));
  });
});
