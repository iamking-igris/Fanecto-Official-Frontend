import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  MIN_INSPECTION_FEE,
  MAX_LINE_ITEM,
  MIN_LEAD_HOURS,
  SLOT_OVERLAP_HOURS,
} from "./inspection-quote-rules.ts";

describe("quote rule constants (provisional)", () => {
  it("min fee is positive integer", () => {
    assert.ok(MIN_INSPECTION_FEE >= 1000);
    assert.equal(MIN_INSPECTION_FEE % 1, 0);
  });
  it("max line item exceeds min", () => {
    assert.ok(MAX_LINE_ITEM > MIN_INSPECTION_FEE);
  });
  it("lead and overlap hours are positive", () => {
    assert.ok(MIN_LEAD_HOURS >= 1);
    assert.ok(SLOT_OVERLAP_HOURS >= 1);
  });
});
