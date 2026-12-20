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

import { rentDay, rentExpiry, rentTermLabel, nextRentExpiry, termProgress } from "./rent-schedule.ts";
describe("Fanecto tenancy periods", () => {
  it("uses Nigerian midnight and calendar months", () => {
    assert.equal(rentDay(new Date("2026-12-31T23:10Z")), "2027-01-01");
    assert.equal(rentExpiry("2027-11-30", 3), "2028-02-29");
    assert.equal(rentExpiry("2028-02-29", 12), "2029-02-28");
  });
  it("does not count down before move-in and stops at expiry", () => {
    const term = (day: string) => termProgress("2027-01-01", "2028-01-01", day);
    assert.equal(term("2026-12-20").percent, 100);
    assert.equal(term("2027-01-01").remaining, 365);
    assert.equal(term("2028-01-01").remaining, 0);
    assert.equal(term("2028-02-01").percent, 0);
  });
});

describe("custom tenancy durations", () => {
  it("calculates years and months as calendar months", () => {
    assert.equal(rentExpiry("2027-01-31", 16), "2028-05-31");
    assert.equal(rentTermLabel("2027-01-31", "2028-05-31"), "1 year 4 months");
    assert.equal(rentTermLabel("2027-01-31", "2027-02-28"), "1 month");
  });
  it("shows exact partial months and days, including short terms", () => {
    assert.equal(rentTermLabel("2027-01-15", "2027-05-13"), "3 months 28 days");
    assert.equal(rentTermLabel("2027-01-15", "2027-01-29"), "14 days");
    assert.equal(nextRentExpiry("2027-01-15", "2027-05-13"), "2027-09-10");
  });
  it("rejects invalid date inputs safely", () => {
    assert.equal(rentTermLabel("2027-01-01", "2027-01-01"), "");
    assert.equal(rentExpiry("2027-02-30", 3), "");
    assert.equal(rentExpiry("2027-01-01", 121), "");
    assert.equal(rentExpiry("9997-12-31", 120), "");
  });
});
