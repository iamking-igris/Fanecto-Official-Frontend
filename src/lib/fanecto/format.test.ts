import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { formatPlace } from "./place.ts";

describe("formatPlace", () => {
  it("joins only parts that have text", () => {
    assert.equal(formatPlace("Yaba", "Lagos"), "Yaba, Lagos");
    assert.equal(formatPlace("Yaba", ""), "Yaba");
    assert.equal(formatPlace("", "Lagos"), "Lagos");
    assert.equal(formatPlace("  Yaba  ", "  Lagos "), "Yaba, Lagos");
  });

  it("drops null, undefined, and whitespace so labels can fall back", () => {
    assert.equal(formatPlace(null, undefined, "   "), "");
    assert.equal(formatPlace(undefined, "Lagos") || "Not set", "Lagos");
    assert.equal(formatPlace("", null) || "Not set", "Not set");
  });
});

import { compareText, compareTimestamps } from "./safe-order.ts";
it("sorts real dates chronologically and leaves absent/malformed dates last", () => {
  const values = [undefined, "2026-12-29T12:00:00+01:00", null, "invalid", "2026-12-29T10:30:00Z", "2026-12-29T10:45:00Z"];
  assert.deepEqual([...values].sort((a,b)=>compareTimestamps(a,b)), [
    "2026-12-29T10:30:00Z", "2026-12-29T10:45:00Z", "2026-12-29T12:00:00+01:00", null, "invalid", undefined,
  ]);
  assert.deepEqual([...values].sort((a,b)=>compareTimestamps(a,b,"desc")).slice(0,3), [
    "2026-12-29T12:00:00+01:00", "2026-12-29T10:45:00Z", "2026-12-29T10:30:00Z",
  ]);
  assert.deepEqual(["12:00", "", "08:00", null].sort(compareText), ["08:00", "12:00", "", null]);
});
